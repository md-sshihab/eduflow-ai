from google.genai import types


AI_TOOLS = [
    types.Tool(
        function_declarations=[
            types.FunctionDeclaration(
                name="get_student_info",
                description="Get student profile information using student database ID.",
                parameters=types.Schema(
                    type=types.Type.OBJECT,
                    properties={
                        "student_id": types.Schema(
                            type=types.Type.INTEGER,
                            description="Student database ID"
                        )
                    },
                    required=["student_id"]
                )
            ),
            types.FunctionDeclaration(
                name="get_attendance_report",
                description="Get a student's attendance summary.",
                parameters=types.Schema(
                    type=types.Type.OBJECT,
                    properties={
                        "student_id": types.Schema(
                            type=types.Type.INTEGER,
                            description="Student database ID"
                        )
                    },
                    required=["student_id"]
                )
            ),
            types.FunctionDeclaration(
                name="check_fee_status",
                description="Check total fees, paid amount and due amount of a student.",
                parameters=types.Schema(
                    type=types.Type.OBJECT,
                    properties={
                        "student_id": types.Schema(
                            type=types.Type.INTEGER,
                            description="Student database ID"
                        )
                    },
                    required=["student_id"]
                )
            ),
            types.FunctionDeclaration(
                name="get_exam_result",
                description="Get all exam results of a student.",
                parameters=types.Schema(
                    type=types.Type.OBJECT,
                    properties={
                        "student_id": types.Schema(
                            type=types.Type.INTEGER,
                            description="Student database ID"
                        )
                    },
                    required=["student_id"]
                )
            )
        ]
    )
]