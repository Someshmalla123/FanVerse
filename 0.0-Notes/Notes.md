# Notes for the class

## how to write commmits
1. feat :
        When you add any feature to your project.
        for example: feat(login): added user login to the controller folder
2. fix: 
        When you add some fixes to your project
        for example: fix(login): fixed user not being able to click the login button
3. test: 
        When you add test cases to your project
        for example: test(login): tested login against all constraints with success


Set-ExecutionPolicy -Scope CurrentUser RemoteSigned
Set-ExecutionPolicy -Scope Process Bypass

# JWT
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"

npm create vite@latest frontend -- --template react
cd frontend
npm install
npm install tailwindcss @tailwindcss/vite
npm install react-router-dom