function distance(x0,y0,x1,y1)
{
    return Math.sqrt(Math.pow(x1-x0,2)+Math.pow(y1-y0,2))
}
const express = require('express');
const path = require('path');
const fs = require('fs');
const server = express();
const PORT = 3000;
const width = 640;
const height = 360;
const radius = 4;
let cellWidth = 8
let cellHeight = 8;
let horizontalCells = parseInt(width/cellWidth);
let verticalCells = parseInt(height/cellHeight);

server.use(express.json());

server.use(express.static(path.join(__dirname)))

let storedData = {};
storedData["users"] = {};
storedData["circles"] = {};
let users = storedData["users"];
let circles = storedData["circles"];
server.post('/removeUser', (req, res) => {
    if (!req.body || !req.body.user) {
        console.log("error removing user");
        return res.status(400).send("Missing user");
    }
    if(!users[req.body.user]){
        console.log("error unknown user");
        return res.status(400).send("Unknown user");
    }
    delete users[req.body.user];
    console.log("Removing User " + req.body.user);
});
function addUser(req)
{
    users[req.body.user] = {};
    console.log("Adding User " + req.body.user);
}
server.post('/addUser', (req, res) => {
    if (!req.body || !req.body.user) {
        console.log("error adding user");
        return res.status(400).send("Missing user");
    }
    addUser(req);
});

server.post('/updateKey', (req, res) => {
    if (!req.body || !req.body.user) {
        console.log("error updating key");
        return res.status(400).send("Missing user");
    }
    if(!users[req.body.user]){
        console.log("error unknown user");
        return res.status(400).send("Unknown user");
    }
    if(req.body.key==110)
    {
        storedData["circles"][Object.keys(storedData["circles"]).length]=[users[req.body.user].mouseX,360-users[req.body.user].mouseY,0,0,radius,-1,-1];
        storedData["circles"][Object.keys(storedData["circles"]).length-1][2] = storedData["circles"][Object.keys(storedData["circles"]).length-1][0];
        storedData["circles"][Object.keys(storedData["circles"]).length-1][3] = storedData["circles"][Object.keys(storedData["circles"]).length-1][1];
    }
    users[req.body.user].key = req.body.key;
    res.send('Key Updated');
});

server.post('/updateMouse', (req, res) => {
    if (!req.body || !req.body.user) {
        console.log("error updating mouse");
        return res.status(400).send("Missing user");
    }
    if(!users[req.body.user]){
        console.log("error unknown user");
        return res.status(400).send("Unknown user");
    }
    users[req.body.user].mouseX = req.body.mouseX;
    users[req.body.user].mouseY = req.body.mouseY;
    res.send('Key Updated');
});

server.post('/updateMouseKeyDown', (req, res) => {
    if (!req.body || !req.body.user) {
        console.log("error updating mouse");
        return res.status(400).send("Missing user");
    }
    if(!users[req.body.user]){
        console.log("error unknown user");
        return res.status(400).send("Unknown user");
    }
    users[req.body.user][req.body.type] = true;
    res.send('Key Updated');
});

server.post('/updateMouseKeyUp', (req, res) => {
    if (!req.body || !req.body.user) {
        console.log("error updating mouse");
        return res.status(400).send("Missing user");
    }
    if(!users[req.body.user]){
        console.log("error unknown user");
        return res.status(400).send("Unknown user");
    }
    users[req.body.user][req.body.type] = false;
    res.send('Button Updated');
});


server.get('/data', (req, res) => {
    res.json(storedData);
});

server.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
function getCompressedIndex(x,y,width)
{
    return x+y*width;
}
function main()
{

    for(let circle in circles)
    {
        let myCircle = circles[circle];
        let x=myCircle[0];
        let y=myCircle[1];
        let r=myCircle[4];
        storedData["circles"][circle][0] = x;
        let ax = 0;
        let ay = 0;
        let dx = 0;
        let dy = 0;
        //ay-=0.1;
        for(let userID in users)
        {
            let userData = users[userID]
            if(!userData["0"]||userData["0"]==false||!userData["mouseX"]||!userData["mouseY"]) continue;
            let dist = distance(userData.mouseX,360-userData.mouseY,x,y);
            if(dist>100||dist==0) continue;
            let dx = userData.mouseX-x;
            let dy = (360-userData.mouseY)-y;
            dx/=dist;
            dy/=dist;
            ax+=Math.min(dx*0.25,0.125);
            ay+=Math.min(dy*0.25,0.125);
        }
        dx = x-myCircle[2];
        dy = y-myCircle[3];
        //dx *= 0.98;
        //dy *= 0.98;
        myCircle[2]=x;
        myCircle[3]=y;
        x+=dx+ax;
        y+=dy+ay;
        x=Math.min(Math.max(r,x),width-r);
        y=Math.min(Math.max(r,y),height-r);
        /*for(let otherCircle in circles)
        {
            if(circle==otherCircle) continue;
            let myOtherCircle = circles[otherCircle];
            let x1=myOtherCircle[0];
            let y1=myOtherCircle[1];
            let r1=myOtherCircle[4];
            let dist = distance(x,y,x1,y1);
            let depth = r+r1-dist;
            if(depth<=0) continue;
            let dx = x1-x;
            let dy = y1-y;
            x-=depth/2.0*dx/dist;
            y-=depth/2.0*dy/dist;
            x1+=depth/2.0*dx/dist;
            y1+=depth/2.0*dy/dist;
            myOtherCircle[0] = x1;
            myOtherCircle[1] = y1;
        }*/
        myCircle[0] = x;
        myCircle[1] = y;
    }
    let lastTime = Date.now();
    for(let i = 0; i<2; i++)
    {
        let grid = Array.from({ length: verticalCells * horizontalCells }, () => []);
        for(let circle in circles)
        {
            myCircle = circles[circle];
            let x = parseInt(myCircle[0]/cellWidth);
            let y = parseInt(myCircle[1]/cellHeight);
            if(x!=myCircle[5]||y!=myCircle[6])
            myCircle[5] = x;
            myCircle[6] = y;
            let index = getCompressedIndex(x,y,horizontalCells);
            //console.log(circle,myCircle[0],myCircle[1],x,y,index);
            if(isNaN(index)) continue;
            grid[index].push(circle);
        }
        for(let circle in circles)
        {
            let myCircle = circles[circle];
            let ix = myCircle[5];
            let iy = myCircle[6];
            if(isNaN(ix+iy)) continue;
            for(let ox = -1; ox<2; ox++)
            {
                for(let oy = -1; oy<2; oy++)
                {
                    tx=ix+ox;
                    ty=iy+oy;
                    tx = (tx+horizontalCells)%horizontalCells;
                    ty = (ty+verticalCells)%verticalCells;
                    let cIndex = getCompressedIndex(tx,ty,horizontalCells);
                    for(let index of grid[cIndex])
                    {
                        if(index==circle) continue;
                        let x = myCircle[0];
                        let y = myCircle[1];
                        let r = myCircle[4];
                        let myOtherCircle = circles[index];
                        let x1=myOtherCircle[0];
                        let y1=myOtherCircle[1];
                        if(isNaN(x1+y1)) continue;
                        let r1=myOtherCircle[4];
                        let dist = distance(x,y,x1,y1);
                        if(dist==0) {myCircle[0]++;continue};
                        let depth = r+r1-dist;
                        if(depth<=0) continue;
                        let dx = x1-x;
                        let dy = y1-y;
                        x-=depth/2.0*dx/dist;
                        y-=depth/2.0*dy/dist;
                        x1+=depth/2.0*dx/dist;
                        y1+=depth/2.0*dy/dist;
                        x=Math.min(Math.max(r,x),width-r);
                        y=Math.min(Math.max(r,y),height-r);
                        x1=Math.min(Math.max(r1,x1),width-r1);
                        y1=Math.min(Math.max(r1,y1),height-r1);
                        myCircle[0] = x;
                        myCircle[1] = y;
                        myOtherCircle[0] = x1;
                        myOtherCircle[1] = y1;
                        let nixo = parseInt(myOtherCircle[0]/cellWidth);
                        let niyo = parseInt(myOtherCircle[1]/cellHeight);
                        if(nixo!=myOtherCircle[5]||niyo!=myOtherCircle[6])
                        {
                            let newIndex = getCompressedIndex(nixo,niyo,horizontalCells);
                            grid[cIndex].splice(grid[cIndex].indexOf(index),1);
                            grid[newIndex].push(index);
                            myOtherCircle[5] = nixo;
                            myOtherCircle[6] = niyo;
                        }
                        let nix = parseInt(myCircle[0]/cellWidth);
                        let niy = parseInt(myCircle[1]/cellHeight);
                        if(nix!=ix||niy!=iy)
                        {
                            let newIndex = getCompressedIndex(nix,niy,horizontalCells);
                            let currentIndex = getCompressedIndex(ix,iy,horizontalCells)
                            grid[currentIndex].splice(grid[currentIndex].indexOf(circle),1);
                            grid[newIndex].push(circle);
                            myCircle[5] = nix;
                            myCircle[6] = niy;
                            ix = nix;
                            iy = niy;
                            ox = -1;
                            oy = -2;
                            break;
                        }
                    }
                }
            }
        }
    }
    //console.log(Date.now()-lastTime,"ms");
}
setInterval(main,10);