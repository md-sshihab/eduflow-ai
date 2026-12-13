from mcp.server.fastmcp import FastMCP


def register_prompts(mcp: FastMCP):

    @mcp.prompt()
    def student_performance_analysis(
        student_name: str,
        attendance_summary: str,
        exam_results: str
    ) -> str:
        """Generate a prompt for analyzing student academic performance."""

        return f"""
You are EduFlow AI, an expert academic performance analyst.

Analyze the following student's performance.

Student Name: {student_name}

Attendance Summary:
{attendance_summary}

Exam Results:
{exam_results}

Provide the analysis in these sections:

1. Overall Performance
2. Attendance Analysis
3. Academic Strengths
4. Areas Needing Improvement
5. Recommendations

Keep the analysis clear, professional and helpful.
Do not invent information that is not provided.
"""