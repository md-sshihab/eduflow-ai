
from mcp.server.fastmcp import FastMCP

from app.mcp_server.tools import mcp
from app.mcp_server.resources import register_resources
from app.mcp_server.prompts import register_prompts


register_resources(mcp)
register_prompts(mcp)

if __name__ == "__main__":
    mcp.run(transport="stdio")