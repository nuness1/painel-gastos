import pandas as pd
from pathlib import Path

ARQUIVO = Path(__file__).parent.parent / "data" / "gastos.xlsx"
COLUNAS = ["id", "data", "descricao", "categoria", "valor"]

def carregar_gastos():
    if ARQUIVO.exists():
        return pd.read_excel(ARQUIVO)
    else:
        return pd.DataFrame(columns=COLUNAS)
    
    pass

def salvar_gastos(df):
    # crie a pasta data se precisar e salve com df.to_excel(ARQUIVO, index=False)
    ARQUIVO.parent.mkdir(exist_ok=True)
    df.to_excel(ARQUIVO, index=False) 

    pass
def adicionar_gasto():
    # 1. validar os dados
    # 2. df = carregar_gastos()
    # 3. novo_id = 1 se o df estiver vazio, senao df["id"].max() + 1
    # 4. montar a nova linha: pd.DataFrame([{"id": novo_id, ...}])
    # 5. df = pd.concat([df, nova_linha], ignore_index=True)
    # 6. salvar_gastos(df)
    pass
def apagar_gasto():
    pass