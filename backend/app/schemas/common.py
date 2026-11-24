from typing import Annotated

from pydantic import StringConstraints

Phone = Annotated[str, StringConstraints(pattern=r"^0\d{9}$")]
Pin = Annotated[str, StringConstraints(pattern=r"^\d{6}$")]
