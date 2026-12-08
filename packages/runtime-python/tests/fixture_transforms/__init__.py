"""Application-supplied transforms shared by the Python conformance fixtures."""

from .collections import COLLECTIONS
from .objects import OBJECTS
from .text import TEXT

TRANSFORMS = COLLECTIONS | OBJECTS | TEXT
