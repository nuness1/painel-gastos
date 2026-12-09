from flask import Flask, jsonify

app = Flask(__name__)

@app.route("/api/teste")
def teste():
    return jsonify({"mensagem": "Servidor funcionando!"})

if __name__ == "__main__":
    app.run(debug=True)