from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.db.session import get_db
from app.db.models import Agent
from app.auth.jwt import verify_password, create_access_token, get_password_hash
from app.auth.schemas import LoginRequest, RegisterRequest, Token, AgentUpdate, AgentPublic, TokenPayload
from app.dependencies import get_current_user

router = APIRouter(prefix="/auth", tags=["auth"])

@router.post("/token", response_model=Token)
async def login(
    login_data: LoginRequest,
    db: AsyncSession = Depends(get_db)
):
    query = select(Agent).where(Agent.email == login_data.email)
    result = await db.execute(query)
    agent = result.scalar_one_or_none()
    
    if not agent or not verify_password(login_data.password, agent.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid credentials",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    access_token = create_access_token(
        data={"sub": str(agent.id), "is_admin": agent.is_admin}
    )
    return {"access_token": access_token, "token_type": "bearer"}

@router.post("/register", response_model=Token)
async def register(
    reg_data: RegisterRequest,
    db: AsyncSession = Depends(get_db)
):
    # Check if user exists
    query = select(Agent).where(Agent.email == reg_data.email)
    result = await db.execute(query)
    if result.scalar_one_or_none():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="User already exists"
        )
    
    new_agent = Agent(
        email=reg_data.email,
        name=reg_data.name,
        phone=reg_data.phone,
        hashed_password=get_password_hash(reg_data.password),
        is_admin=False # Default to regular user
    )
    db.add(new_agent)
    await db.commit()
    await db.refresh(new_agent)
    
    access_token = create_access_token(
        data={"sub": str(new_agent.id), "is_admin": new_agent.is_admin}
    )
    return {"access_token": access_token, "token_type": "bearer"}

@router.get("/me", response_model=AgentPublic)
async def read_user_me(
    db: AsyncSession = Depends(get_db),
    current_user: TokenPayload = Depends(get_current_user)
):
    query = select(Agent).where(Agent.id == current_user.sub)
    result = await db.execute(query)
    agent = result.scalar_one_or_none()
    if not agent:
        raise HTTPException(status_code=404, detail="User not found")
    return agent

@router.put("/me", response_model=AgentPublic)
async def update_user_me(
    data: AgentUpdate,
    db: AsyncSession = Depends(get_db),
    current_user: TokenPayload = Depends(get_current_user)
):
    query = select(Agent).where(Agent.id == current_user.sub)
    result = await db.execute(query)
    agent = result.scalar_one_or_none()
    if not agent:
        raise HTTPException(status_code=404, detail="User not found")

    update_data = data.model_dump(exclude_unset=True)
    if "password" in update_data and update_data["password"]:
        update_data["hashed_password"] = get_password_hash(update_data.pop("password"))
    elif "password" in update_data:
        update_data.pop("password")
        
    for key, value in update_data.items():
        setattr(agent, key, value)
        
    await db.commit()
    await db.refresh(agent)
    return agent
