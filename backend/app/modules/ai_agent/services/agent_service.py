
from fastapi import HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from google.genai import types

from app.core.config import settings
from app.integrations.llm.gemini_client import client
from app.integrations.llm.prompts import SYSTEM_PROMPT

from app.modules.ai_agent.tools.tool_definitions import AI_TOOLS
from app.modules.ai_agent.tools.student_tools import get_student_info
from app.modules.ai_agent.tools.attendance_tools import get_attendance_report
from app.modules.ai_agent.tools.fee_tools import check_fee_status
from app.modules.ai_agent.tools.exam_tools import get_exam_result

from app.modules.knowledge.services.knowledge_service import (
    retrieve_knowledge,
)


TOOL_FUNCTIONS = {
    "get_student_info": get_student_info,
    "get_attendance_report": get_attendance_report,
    "check_fee_status": check_fee_status,
    "get_exam_result": get_exam_result,
}


async def run_agent(
    db: AsyncSession,
    message: str,
    center_id: int
):
    try:
        # Step 1: Retrieve relevant knowledge from pgvector
        knowledge_results = await retrieve_knowledge(
            db=db,
            center_id=center_id,
            query=message,
            limit=5
        )

        knowledge_context = "\n\n".join(
            [
                f"Source: {item['source']}\nContent: {item['content']}"
                for item in knowledge_results
            ]
        )

        # Step 2: Prepare the prompt with retrieved context
        agent_message = message

        if knowledge_context:
            agent_message = f"""
User Question:
{message}

Relevant Knowledge Base Context:
{knowledge_context}

Instructions:
- Use the knowledge context when it is relevant.
- Do not invent information.
- If the context does not contain the answer, clearly say that the information is unavailable in the knowledge base.
"""

        # Step 3: Ask Gemini to process the request
        response = await client.aio.models.generate_content(
            model=settings.GEMINI_MODEL,
            contents=agent_message,
            config=types.GenerateContentConfig(
                system_instruction=SYSTEM_PROMPT,
                tools=AI_TOOLS,
                temperature=settings.GEMINI_TEMPERATURE
            )
        )

        function_calls = response.function_calls

        # Step 4: Return normal response if no tool is requested
        if not function_calls:
            return response.text or ""

        # Step 5: Execute requested database tools
        tool_results = []

        for function_call in function_calls:
            function_name = function_call.name
            arguments = dict(function_call.args or {})

            tool_function = TOOL_FUNCTIONS.get(function_name)

            if tool_function is None:
                raise ValueError("Unknown AI tool")

            student_id = arguments.get("student_id")

            if not isinstance(student_id, int):
                raise ValueError("Invalid student ID")

            result = await tool_function(
                db=db,
                student_id=student_id,
                center_id=center_id
            )

            tool_results.append(
                types.Part.from_function_response(
                    name=function_name,
                    response={"result": result}
                )
            )

        # Step 6: Generate final response using tool results
        final_response = await client.aio.models.generate_content(
            model=settings.GEMINI_MODEL,
            contents=[
                types.Content(
                    role="user",
                    parts=[
                        types.Part.from_text(text=agent_message)
                    ]
                ),
                response.candidates[0].content,
                types.Content(
                    role="user",
                    parts=tool_results
                )
            ],
            config=types.GenerateContentConfig(
                system_instruction=SYSTEM_PROMPT,
                temperature=settings.GEMINI_TEMPERATURE
            )
        )

        return final_response.text or ""

    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="AI agent could not process the request"
        ) from exc
