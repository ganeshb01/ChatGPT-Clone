from flask import Flask, render_template, jsonify, request
from flask_pymongo import PyMongo
import requests

OPENROUTER_API_KEY = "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"
OPENROUTER_API_URL = "https://openrouter.ai/api/v1/chat/completions"

app = Flask(__name__)
app.config["MONGO_URI"] = "mongodb+srv://Success01:Ganesh01@chatgpt.bipjchj.mongodb.net/Chatgpt"
mongo = PyMongo(app)

@app.route("/")
def home():
    chats = list(mongo.db.chats.find({}))
    return render_template("index.html", myChats=chats)


@app.route("/api", methods=["POST"])
def qa():
    data = request.get_json()
    question = data.get("question", "").strip()

    if not question:
        return jsonify({"error": "Question is empty"}), 400

    chat = mongo.db.chats.find_one({"question": question})
    
    if chat:
        return jsonify({"question": question, "answer": chat["answer"]})

    headers = {
        "Authorization": f"Bearer {OPENROUTER_API_KEY}",
        "HTTP-Referer": "http://localhost",
        "X-Title": "WSP ChatBot",
        "Content-Type": "application/json"
    }

    payload = {
        "model": "deepseek/deepseek-chat",  # Make sure to use full model path from OpenRouter
        "messages": [{"role": "user", "content": question}],
        "temperature": 0.7,
        "max_tokens": 256
    }

    try:
        response = requests.post(OPENROUTER_API_URL, headers=headers, json=payload)
        if response.status_code == 200:
            result = response.json()
            print("OpenRouter Response:", result)
            answer = result["choices"][0]["message"]["content"]
            mongo.db.chats.insert_one({"question": question, "answer": answer})
            return jsonify({"question": question, "answer": answer})
        else:
            print("OpenRouter Error:", response.status_code, response.text)
            return jsonify({"error": "Failed to get response from OpenRouter"}), 500
    except Exception as e:
        print("Exception:", str(e))
        return jsonify({"error": "Exception occurred"}), 500

if __name__ == "__main__":
    app.run(debug=True, port=5001)
