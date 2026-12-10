import json
import os
from flask import Flask, render_template, request, jsonify, session
import minigame
from epeli import attempt, generate_answer

app = Flask(__name__, template_folder="static")
TIEDOSTO = "data/scores.json"

app.secret_key = "ripuli"

def lue_pisteet():
    if not os.path.exists(TIEDOSTO):
        return {"players": []}
    with open(TIEDOSTO, "r", encoding="utf-8") as f:
        return json.load(f)


def tallenna_pisteet(data):
    if not os.path.exists("data"):
        os.mkdir("data")
    with open(TIEDOSTO, "w", encoding="utf-8") as f:
        json.dump(data, f, indent=2, ensure_ascii=False)

#etusivu ja nimen kysely sivu
@app.route("/")
def index():
    return render_template("index.html") #renderöi etusivun


@app.route('/menu', methods=['POST', 'GET'])
def mainmenu():
    if request.method == 'POST':
        username = request.form.get('username', '').strip()
        avatar = request.form.get('avatar')
        if username:
            session['username'] = username #session muistaa nimen sivujen vaihdon välillä
        if avatar in ['apina1.jpg', 'apina2.jpg', 'apina3.jpg', 'apina4.jpg']:
            session['avatar'] = avatar
    return render_template('mainmenu.html') 

@app.route('/games', methods=['POST', 'GET'])
def games():
    if request.method == 'POST':
        username = request.form.get('username', '').strip()
        avatar = request.form.get('avatar')
        if username:
            session['username'] = username
        if avatar in ['apina1.jpg', 'apina2.jpg', 'apina3.jpg', 'apina4.jpg']:
            session['avatar'] = avatar
    return render_template('games.html')

@app.route('/epeli', methods=['POST', 'GET'])
def epeli():
    diff = request.args.get("diff", "easy").capitalize() #oletusarvo helppo ja hakee vaikeustason URL parametristä
    if request.method == 'POST':
        username = request.form.get('username', '').strip()
        avatar = request.form.get('avatar')
        if username:
            session['username'] = username
        if avatar in ['apina1.jpg', 'apina2.jpg', 'apina3.jpg', 'apina4.jpg']:
            session['avatar'] = avatar
    session["epeli_answer"] = generate_answer(diff) 
    session["epeli_diff"] = diff
    session["epeli_lives"] = 5
    session["epeli_end"] = False



    return render_template('epeli.html', diff = diff)  #välittää vaikeustason

@app.route('/api/epeli/guess', methods=["POST"])
def epeli_guess():

    #jos peli on ohi niin ei enään arvauksia
    if session["epeli_end"]:
        return jsonify({"error": "Game is over"}), 400

    #pelaajan arvaus
    data = request.get_json()
    guess = data.get("guess")

    #haetaan oikea vastaus sessionista
    answer = session.get("epeli_answer")

    result = attempt(guess, answer)

    #väärä arvaus -hp
    if guess != answer:
        session["epeli_lives"] -= 1

    if guess == answer:
        session["epeli_end"] = True

    elif session["epeli_lives"] == 0:
        session["epeli_end"] = True
        result = f"Game Over! Answer: {answer}"

    return jsonify({
        "result": result,
        "lives": session["epeli_lives"],
        "end": session["epeli_end"]
    })

@app.route('/ShbShb', methods=['POST', 'GET'])
def ShbShb():
    diff = request.args.get("diff", "Easy")
    if request.method == 'POST':
        username = request.form.get('username', '').strip()
        avatar = request.form.get('avatar')
        if username:
            session['username'] = username
        if avatar in ['apina1.jpg', 'apina2.jpg', 'apina3.jpg', 'apina4.jpg']:
            session['avatar'] = avatar
    return render_template('ShbShb.html', diff = diff)

@app.route('/how_to', methods=['POST', 'GET'])
def how_to():
    if request.method == 'POST':
        username = request.form.get('username', '').strip()
        avatar = request.form.get('avatar')
        if username:
            session['username'] = username
        if avatar in ['apina1.jpg', 'apina2.jpg', 'apina3.jpg', 'apina4.jpg']:
            session['avatar'] = avatar
    return render_template('how_to.html')

@app.route("/api/player", methods=["POST"])
def aseta_pelaaja():
    tiedot = request.get_json()
    nimi = tiedot.get("nickname", "").strip()
    avatar = tiedot.get("avatar", "avatar1")

    if nimi == "":
        return jsonify({"error": "Nimimerkki puuttuu"}), 400

    data = lue_pisteet()

    for pelaaja in data["players"]:
        if pelaaja["nickname"].lower() == nimi.lower():
            pelaaja["avatar"] = avatar
            tallenna_pisteet(data)
            return jsonify(pelaaja)

    uusi_pelaaja = {
        "nickname": nimi,
        "avatar": avatar,
        "total_score": 0,
        "games": {
            "game1": {"best_score": 0, "played": 0},
            "game2": {"best_score": 0, "played": 0}
        }
    }
    data["players"].append(uusi_pelaaja)
    tallenna_pisteet(data)
    return jsonify(uusi_pelaaja), 201


@app.route("/api/score", methods=["POST"])
def lisaa_pisteet():
    tiedot = request.get_json()
    nimi = tiedot.get("nickname", "").strip()
    peli = tiedot.get("game", "game1")
    vaikeustaso = (tiedot.get("difficulty") or tiedot.get("diff") or "easy").lower()
    voitti = tiedot.get("won", False)

    saadut_pisteet = 0
    if voitti:
        if vaikeustaso == "easy":
            saadut_pisteet = 10
        elif vaikeustaso == "medium":
            saadut_pisteet = 20
        elif vaikeustaso == "hard":
            saadut_pisteet = 30

    data = lue_pisteet()

    for pelaaja in data["players"]:
        if pelaaja["nickname"].lower() == nimi.lower():
            # Lisätään pisteet kokonaispottiin
            pelaaja["total_score"] += saadut_pisteet

            # Päivitetään pelikohtaiset tilastot
            if peli not in pelaaja["games"]:
                pelaaja["games"][peli] = {"best_score": 0, "played": 0}

            pelaaja["games"][peli]["played"] += 1
            if saadut_pisteet > pelaaja["games"][peli]["best_score"]:
                pelaaja["games"][peli]["best_score"] = saadut_pisteet

            tallenna_pisteet(data)
            return jsonify({
                "earned": saadut_pisteet,
                "total_score": pelaaja["total_score"],
                "game_stats": pelaaja["games"][peli]
            })

    return jsonify({"error": "Pelaajaa ei löytynyt"}), 404


@app.route("/api/leaderboard", methods=["GET"])
def hae_pistetaulukko():
    data = lue_pisteet()
    pelaajat = data["players"]
    pelaajat.sort(key=lambda p: p["total_score"], reverse=True)
    return jsonify(pelaajat[:10])

@app.route("/api/minigame/board", methods=["GET"])
def get_minigame_board():
    difficulty = request.args.get("difficulty", "easy")
    board = minigame.create_board(difficulty)
    return jsonify({
        "size": board["size"],
        "start": list(board["start"]),
        "obstacles": [list(o) for o in board["obstacles"]],
        "difficulty": board["difficulty"],
    })


@app.route("/api/minigame/validate", methods=["POST"])
def validate_minigame_path():
    data = request.get_json() or {}
    raw_path = data.get("path", [])
    path = [tuple(p) for p in raw_path]
    board = data.get("board")

    ok, message = minigame.validate_path(path, board)
    return jsonify({"ok": ok, "message": message})


@app.route("/minigame", methods=["GET", "POST"])
def minigame_page():
    return render_template(
        "minigame.html",
        username=session.get("username", ""),
        avatar=session.get("avatar", "apina1.jpg"),
    )


@app.route("/scoreboard", methods=["GET", "POST"])
def scoreboard_page():
    return render_template(
        "scoreboard.html",
        username=session.get("username", ""),
        avatar=session.get("avatar", "apina1.jpg"),
    )

if __name__ == "__main__":
    app.run(debug=True)
