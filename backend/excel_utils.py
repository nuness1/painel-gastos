import pandas as pd
from pathlib import Path

ARQUIVO = Path(__file__).parent.parent / "data" / "gastos.xlsx"
COLUNAS = ["id", "data", "descricao", "categoria", "valor"]

def carregar_gastos():
    if ARQUIVO.exists():
        return pd.read_excel(ARQUIVO)
    else:
        return pd.DataFrame(columns=COLUNAS)
    

def salvar_gastos(df):

    ARQUIVO.parent.mkdir(exist_ok=True)
    df.to_excel(ARQUIVO, index=False) 


def validar_gasto(descricao, valor):
    if not str(descricao).strip():
        raise ValueError("A descrição não pode ficar vazia.")
    try:
        valor = float(valor)
    except (TypeError, ValueError):
        raise ValueError("O valor precisa ser um número.")
    if valor <= 0:
        raise ValueError("O valor precisa ser maior que zero.")
    return valor


def adicionar_gasto(data, descricao, categoria, valor):
    valor = validar_gasto(descricao, valor)
    df = carregar_gastos()
    if df.empty:
        novo_id = 1
    else:
        novo_id = int(df["id"].max()) + 1
    nova_linha = pd.DataFrame([{
        "id": novo_id,
        "data": data,
        "descricao": descricao.strip(),
        "categoria": categoria,
        "valor": valor,
    }])
    df = pd.concat([df, nova_linha], ignore_index=True)
    salvar_gastos(df)


def apagar_gasto(id_gasto):
    df = carregar_gastos()
    df = df[df["id"] != id_gasto]

    salvar_gastos(df)