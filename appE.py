from flask import Flask, render_template, request, session

app = Flask(__name__, template_folder='static')
app.secret_key = "ripuli"

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/menu', methods=['POST', 'GET'])
def mainmenu():
    if request.method == 'POST':
        username = request.form.get('username', '').strip()
        avatar = request.form.get('avatar')
        if username:
            session['username'] = username

        if avatar in ['apina1.jpg', 'apina2.jpg', 'apina3.jpg', 'apina4.jpg']:
            session['avatar'] = avatar

    
    return render_template('mainmenu.html')

@app.route('/epeli')
def epeli():
    return render_template('epeli.html')

if __name__ == '__main__':
    app.run(debug=True)
    