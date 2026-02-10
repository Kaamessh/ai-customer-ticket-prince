from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel
from sqlalchemy.ext.asyncio import AsyncSession
from fastapi.security import OAuth2PasswordBearer
from typing import Optional
import re
import json
import uuid

from langchain_core.prompts import ChatPromptTemplate
from langchain_core.output_parsers import JsonOutputParser, StrOutputParser
from pydantic import BaseModel, Field

from backend.app.rag.pipeline import run_rag_query
from backend.app.rag.generator import get_llm
from backend.app.database.core import get_db
from backend.app.entities.tickets import Ticket
from backend.app.user.service import verify_token, get_user_by_email
from backend.app.entities.user import User as DBUser
from backend.app.entities.conversation import Conversation, Message

chat_router = APIRouter(prefix="/ai", tags=["ai"])
ticket_router = APIRouter(prefix="/tickets", tags=["tickets"])

oauth2_scheme_optional = OAuth2PasswordBearer(tokenUrl="/users/token", auto_error=False)

class ChatRequest(BaseModel):
    message: str
    history: list[dict] = []
    conversation_id: Optional[str] = None

class DraftTicket(BaseModel):
    issue: str = Field(description="Summarized issue title")
    category: str = Field(description="Inferred category (Hardware, Software, Network, Access, Other)")

async def get_current_user_optional(
    token: Optional[str] = Depends(oauth2_scheme_optional),
    db: AsyncSession = Depends(get_db)
) -> Optional[DBUser]:
    if not token:
        return None
    try:
        email = await verify_token(token)
        return await get_user_by_email(db, email)
    except HTTPException:
        return None
    except Exception:
        return None

async def generate_draft_ticket(history: list[dict]) -> dict:
    llm = get_llm()
    parser = JsonOutputParser(pydantic_object=DraftTicket)
    
    prompt = ChatPromptTemplate.from_messages([
        ("system", "You are a helpdesk assistant. Summarize the user's issue from the conversation below into a JSON object with 'issue' and 'category'.\n\n{format_instructions}"),
        ("user", "Conversation History:\n{history}")
    ])
    
    chain = prompt | llm | parser
    
    # Format history as string
    history_str = "\n".join([f"{msg.get('role')}: {msg.get('content')}" for msg in history])
    
    try:
        result = await chain.ainvoke({"history": history_str, "format_instructions": parser.get_format_instructions()})
        # Add generated fields
        result["ticket_id"] = f"TCK-{str(uuid.uuid4())[:8].upper()}"
        result["status"] = "NEW"
        return result
    except Exception as e:
        print(f"Draft Gen Error: {e}")
        # Fallback
        return {
            "ticket_id": f"TCK-{str(uuid.uuid4())[:8].upper()}",
            "issue": "User reported issue",
            "category": "Other",
            "status": "NEW"
        }

async def update_draft_ticket(current_json: dict, user_edits: str) -> dict:
    llm = get_llm()
    parser = JsonOutputParser(pydantic_object=DraftTicket)
    
    prompt = ChatPromptTemplate.from_messages([
        ("system", "You are a helpdesk assistant. Update the following Ticket JSON based on the user's request.\n"
                   "RULES:\n"
                   "- Update ONLY 'issue' and 'category' if requested.\n"
                   "- Do NOT change 'ticket_id' or 'status'.\n"
                   "- Return the full valid JSON.\n\n"
                   "{format_instructions}"),
        ("user", "Current JSON:\n{current_json}\n\nUser Request: {user_edits}")
    ])
    
    chain = prompt | llm | parser
    
    try:
        # We invoke expecting structure but we might need to patch back id/status if LLM messes up
        result = await chain.ainvoke({
            "current_json": json.dumps(current_json), 
            "user_edits": user_edits,
            "format_instructions": parser.get_format_instructions()
        })
        
        # Enforce immutability
        result["ticket_id"] = current_json["ticket_id"]
        result["status"] = current_json["status"]
        return result
    except Exception as e:
        print(f"Update Gen Error: {e}")
        return current_json

def extract_json_block(text: str) -> dict | None:
    # Try to find JSON inside ```json ... ``` or just raw
    match = re.search(r"```json\s*(\{.*?\})\s*```", text, re.DOTALL)
    if match:
        try:
            return json.loads(match.group(1))
        except:
            pass
    # Try finding first { and last }
    try:
        start = text.find("{")
        end = text.rfind("}")
        if start != -1 and end != -1:
            return json.loads(text[start:end+1])
    except:
        pass
    return None

@chat_router.post("/chat")
async def chat(
    request: ChatRequest, 
    db: AsyncSession = Depends(get_db),
    user: Optional[DBUser] = Depends(get_current_user_optional)
):
    try:
        # 1. Handle Conversation ID or Create New
        conversation_id = request.conversation_id
        if not conversation_id:
            # Title is first 50 chars of message
            title = request.message[:50] + "..." if len(request.message) > 50 else request.message
            new_conv = Conversation(user_id=user.id if user else None, title=title)
            db.add(new_conv)
            await db.commit()
            await db.refresh(new_conv)
            conversation_id = str(new_conv.id)
            
        # 2. Save User Message
        user_msg = Message(conversation_id=conversation_id, role='user', content=request.message)
        db.add(user_msg)
        await db.commit()

        # 3. Process Logic
        last_ai_msg = ""
        if request.history and request.history[-1].get("role") in ["assistant", "ai"]:
            last_ai_msg = request.history[-1].get("content", "")

        response_data = {}

        # STATE: Ticket Confirmation ("Would you like...")
        if "Would you like to raise a support ticket?" in last_ai_msg:
            user_response = request.message.strip().lower()
            if user_response in ["yes", "y", "sure", "yeah"]:
                # Step 1: Generate Draft
                draft = await generate_draft_ticket(request.history)
                response_data = {
                    "response": f"Please review the ticket details. You may edit the Issue or Category if needed.\n"
                                f"Type CONFIRM to submit or provide updated values.\n\n"
                                f"```json\n{json.dumps(draft, indent=2)}\n```"
                }
            elif user_response in ["no", "n"]:
                response_data = {"response": "Understood. Let me know if you need anything else!"}
            else:
                 # Default fallthrough if not yes/no? Or should we run RAG? 
                 # Original logic would fall through if not matched? No, it was if/elif. 
                 # If not yes/no, we should probably treat as normal message?
                 # Let's assume fallthrough to RAG if ambiguous, or just clarify.
                 # Original code implicitly fell through to RAG if no match? 
                 # No, checking original code:
                 # if "Would you like..." in last_ai_msg:
                 #    if yes: ...
                 #    elif no: ...
                 #    (implicit else: do nothing here, fall to next block)
                 pass

        # STATE: Draft Review (Check if last message has JSON draft)
        # Only check if response_data is not set yet
        if not response_data:
            draft_json = extract_json_block(last_ai_msg)
            if draft_json and "ticket_id" in draft_json and draft_json.get("status") == "NEW":
                user_input = request.message.strip()
                
                if user_input.upper() == "CONFIRM":
                    # Step 4: Final Save
                    description = f"{draft_json.get('issue', 'Issue')}\n\nCategory: {draft_json.get('category')}\n\nChat Log:\n"
                    for msg in request.history:
                         description += f"{msg.get('role')}: {msg.get('content')}\n"
                    
                    # Verify Status
                    status_val = draft_json.get("status", "NEW")
                    # simple validation if needed, or just trust LLM/default
                    
                    ticket = Ticket(
                        readable_id=draft_json["ticket_id"],
                        title=draft_json.get("issue"),
                        category=draft_json.get("category"),
                        description=description,
                        status=status_val,
                        priority="Default",
                        user_id=user.id if user else None
                    )
                    db.add(ticket)
                    await db.commit()
                    
                    response_data = {"response": "Your ticket has been successfully created."}
                else:
                    # Step 3: Handle Edits
                    updated_draft = await update_draft_ticket(draft_json, user_input)
                    response_data = {
                        "response": f"Updated ticket details. Type CONFIRM to submit or continue editing.\n\n"
                                    f"```json\n{json.dumps(updated_draft, indent=2)}\n```"
                    }

        # Otherwise, run RAG flow
        if not response_data:
            response = await run_rag_query(request.message, request.history)
            response_data = {"response": response}
            
        # 4. Save AI Response
        if response_data and "response" in response_data:
             ai_msg = Message(conversation_id=conversation_id, role='assistant', content=response_data["response"])
             db.add(ai_msg)
             await db.commit()
             
        response_data["conversation_id"] = conversation_id
        return response_data
        
    except Exception as e:
        print(f"Error in chat endpoint: {e}")
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))

@chat_router.get("/history")
async def get_history(
    db: AsyncSession = Depends(get_db),
    user: Optional[DBUser] = Depends(get_current_user_optional)
):
    if not user:
        return []
    
    from sqlalchemy import select, or_
    
    # We want a unified list of {id, title, created_at, type}
    # But for simplicity, let's fetch both and combine in python
    
    # 1. Fetch Conversations
    res_conv = await db.execute(select(Conversation).where(Conversation.user_id == user.id).order_by(Conversation.created_at.desc()))
    conversations = res_conv.scalars().all()
    
    # 2. Fetch Tickets (User's OR Anonymous)
    res_ticket = await db.execute(select(Ticket).where(or_(Ticket.user_id == user.id, Ticket.user_id.is_(None))).order_by(Ticket.created_at.desc()))
    tickets = res_ticket.scalars().all()
    
    # Combine
    combined = []
    
    for c in conversations:
        combined.append({
            "id": str(c.id),
            "title": c.title,
            "created_at": c.created_at,
            "type": "conversation"
        })
        
    for t in tickets:
        # Avoid duplicates if we eventually link them. For now they are separate.
        combined.append({
            "id": str(t.id),
            "title": f"Ticket: {t.title or t.readable_id}",
            "created_at": t.created_at,
            "type": "ticket"
        })
        
    # Sort by created_at desc
    combined.sort(key=lambda x: x["created_at"], reverse=True)
    
    return combined

@chat_router.get("/history/{item_id}")
async def get_conversation(
    item_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    user: Optional[DBUser] = Depends(get_current_user_optional)
):
    # Try Conversation first
    from sqlalchemy import select
    res_conv = await db.execute(select(Conversation).where(Conversation.id == item_id))
    conversation = res_conv.scalar_one_or_none()
    
    if conversation:
        if user and conversation.user_id and conversation.user_id != user.id:
            raise HTTPException(status_code=403, detail="Access denied")
            
        res_msgs = await db.execute(select(Message).where(Message.conversation_id == item_id).order_by(Message.created_at))
        messages = res_msgs.scalars().all()
        return {
            "id": conversation.id,
            "title": conversation.title,
            "messages": messages,
            "type": "conversation"
        }
        
    # Try Ticket
    res_ticket = await db.execute(select(Ticket).where(Ticket.id == item_id))
    ticket = res_ticket.scalar_one_or_none()
    
    if ticket:
        if user and ticket.user_id and ticket.user_id != user.id:
            raise HTTPException(status_code=403, detail="Access denied")
            
        # Parse description to messages
        # Layout: "... \n\nChat Log:\nuser: ...\nassistant: ..."
        # We need a robust parser.
        messages = []
        
        desc = ticket.description or ""
        # Find "Chat Log:"
        if "Chat Log:" in desc:
            log_part = desc.split("Chat Log:")[1]
            # Split by lines
            lines = log_part.strip().split("\n")
            for line in lines:
                # Naive parsing: "role: content"
                # But content might have colons.
                # Role is usually 'user' or 'content' (wait, 'assistant')
                # Let's split on first colon
                parts = line.split(":", 1)
                if len(parts) == 2:
                    role = parts[0].strip().lower()
                    content = parts[1].strip()
                    if role in ['user', 'assistant', 'ai']:
                        messages.append({"role": role, "content": content})
                    else:
                        # Append to previous message if multiline? 
                        # Or just ignore
                        pass
        else:
            # Maybe just treat whole description as initial user message?
            messages.append({"role": "user", "content": desc})
            
        return {
            "id": ticket.id,
            "title": f"Ticket: {ticket.title}",
            "messages": messages,
            "type": "ticket"
        }

    raise HTTPException(status_code=404, detail="Conversation or Ticket not found")

@ticket_router.get("/history")
async def get_tickets_history(
    db: AsyncSession = Depends(get_db),
    user: Optional[DBUser] = Depends(get_current_user_optional)
):
    if not user:
        raise HTTPException(status_code=401, detail="Unauthorized")
        
    from sqlalchemy import select, or_
    result = await db.execute(
        select(Ticket)
        .where(or_(Ticket.user_id == user.id, Ticket.user_id.is_(None)))
        .order_by(Ticket.created_at.desc())
    )
    tickets = result.scalars().all()
    return tickets
