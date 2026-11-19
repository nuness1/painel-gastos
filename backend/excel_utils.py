import pandas as pd
from pathlib import Path

ARQUIVO = Path(__file__).parent.parent / "data" / "gastos.xlsx"
COLUNAS = ["id", "data", "descricao", "categoria", "valor"]

