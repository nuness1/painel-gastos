from flask import Flask, jsonify, request, send_from_directory
from excel_utils import carregar_gastos, adicionar_gasto, apagar_gasto

app = Flask(__name__, static_folder="../frontend", static_url_path="")


@app.route("/")
def inicio():
    return send_from_directory(app.static_folder, "index.html")


@app.route("/api/teste")
def teste():
    return jsonify({"mensagem": "Servidor funcionando!"})


@app.route("/api/gastos", methods=["GET"])
def listar_gastos():
    df = carregar_gastos()
    return jsonify(df.to_dict(orient="records"))


@app.route("/api/gastos", methods=["POST"])
def criar_gasto():
    dados = request.get_json()
    try:
        adicionar_gasto(
            dados["data"],
            dados["descricao"],
            dados["categoria"],
            dados["valor"],
        )
    except KeyError:
        return jsonify({"erro": "Faltou algum campo."}), 400
    except ValueError as erro:
        return jsonify({"erro": str(erro)}), 400
    return jsonify({"ok": True}), 201


@app.route("/api/gastos/<int:id_gasto>", methods=["DELETE"])
def remover_gasto(id_gasto):
    apagar_gasto(id_gasto)
    return jsonify({"ok": True})


@app.route("/api/resumo", methods=["GET"])
def resumo():
    df = carregar_gastos()
    if df.empty:
        return jsonify({
            "total": 0,
            "categorias": {"labels": [], "valores": []},
            "meses": {"labels": [], "valores": []},
        })

    por_categoria = df.groupby("categoria")["valor"].sum()
    df["mes"] = df["data"].astype(str).str[:7]
    por_mes = df.groupby("mes")["valor"].sum().sort_index()

    return jsonify({
        "total": float(df["valor"].sum()),
        "categorias": {
            "labels": por_categoria.index.tolist(),
            "valores": [float(v) for v in por_categoria.values],
        },
        "meses": {
            "labels": por_mes.index.tolist(),
            "valores": [float(v) for v in por_mes.values],
        },
    })


if __name__ == "__main__":
    app.run(debug=True)