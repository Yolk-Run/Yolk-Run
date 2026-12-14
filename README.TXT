YOLK RUN WEBSITE

index.html the website
game.html YOUR GAME GOES HERE. Your current game is already in it.
                   If you replace it, paste your whole game file, then add this line just before </body>:
                   <script src="online.js"></script>
online.js server list and leaderboard
server.js web server and database (creates yolkrun.db)

Run on your computer: node server.js then open http://localhost:3000
Put online: use a Node.js host (22.13 or newer), start command "node server.js".
The host needs a persistent disk, with DB_FILE pointing to a file on it, or the database resets on redeploy.
Without a Node host (static hosting), upload index.html, game.html and online.js: the game works, the server list is hidden.

OWNER PASSWORD: game.html has OWNER='CHANGE_ME_BEFORE_PUBLISHING'. The admin panel stays locked until changed.
Anything in frontend code can be read by any visitor, so this is not real security. Never reuse a real password,
and do not use the old one (eggboss)