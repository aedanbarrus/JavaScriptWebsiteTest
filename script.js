var canvas = document.getElementById("myCanvas");
var context = canvas.getContext("2d");
let userID;
let key;
let mouseX;
let mouseY;

let serverData;
let priorData;
let circles;
let priorCircles;
let users;
let priorUsers;

let delta;
let lastTime;
let updateFrameTime = 10;
let updateDataTime = 20;

window.addEventListener('beforeunload', function (e) {
    e.preventDefault();
    fetch('/removeUser', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ user: userID})
            })
            .then(res => res.text());
});

function setData(data)
{
    const p = document.getElementById("0");
    priorData = serverData;
    priorUsers = users;
    priorCircles = circles;
    serverData = { ...data };
    circles = serverData["circles"];
    users = serverData["users"];
    delete data["circles"];
    delete data["circlesOld"];
    p.innerHTML = JSON.stringify(data);
    console.log(Date.now()-delta);
    lastTime = Date.now();
}

function line(x1, y1, x2, y2)
{
    context.beginPath();
    context.moveTo(x1, y1);
    context.lineTo(x2, y2);
    context.stroke();
}
function circle(x,y,r)
{
    context.beginPath();
    context.arc(x,y,r,0,2*Math.PI);
    context.stroke();
}

let myValue = "Default";
userID = parseInt(Math.random()*(2*2000000-1))
fetch('/addUser', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ user: userID})
            })
            .then(res => res.text());
document.onkeypress = function (e) {
    fetch('/updateKey', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({user: userID, key: e.keyCode})
        })
        .then(res => res.text());
}
document.onmousedown = function(e) {
    fetch('/updateMouseKeyDown', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({user: userID, type: e.button})
    })
    .then(res => res.text());
};

document.onmouseup = function(e) {
    fetch('/updateMouseKeyUp', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({user: userID, type: e.button})
    })
    .then(res => res.text());
};

document.addEventListener('mousemove', (event) => {
    var rect = canvas.getBoundingClientRect();
    let newMouseX = event.clientX - rect.left;
    let newMouseY = event.clientY - rect.top;
    if(newMouseX!=mouseX||newMouseY!=mouseY)
    {
        fetch('/updateMouse', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({user: userID, mouseX: newMouseX, mouseY: newMouseY})
                })
                .then(res => res.text());
        mouseX = newMouseX;
        mouseY = newMouseY;
    }
});
function main()
{
    context.clearRect(0, 0, canvas.width, canvas.height);
    let lerp = (Date.now()-lastTime)/updateDataTime;
    lerp = Math.max(0.0,Math.min(1.0,lerp));
    for(let x in users)
    {
        if (!priorUsers || !priorUsers[x] || !users[x]) continue;
        let myUser = users[x];
        let myUserOld = priorUsers[x];
        if (x!=userID&&x!="circles")
        {
            context.strokeStyle = 'rgb(0,0,0)';
            let x1, y1;
            if(updateDataTime!=updateFrameTime&&updateFrameTime<updateDataTime)
            {
                x1 = myUser.mouseX*lerp+myUserOld.mouseX*(1-lerp);
                y1 = myUser.mouseY*lerp+myUserOld.mouseY*(1-lerp);
            }
            else
            {
                x1 = myUser.mouseX;
                y1 = myUser.mouseY;
            }
            circle(x1,y1,10);
        }
    }
    let myTime = Date.now();
    if(serverData && circles)
    for(let myCircle in circles)
    {
        if(!(priorCircles)||!(priorCircles[myCircle])) continue;
        let cCircle = circles[myCircle];
        let cCircleOld = priorCircles[myCircle];
        let x = cCircle[0]*lerp+(1-lerp)*cCircleOld[0];
        let y = cCircle[1]*lerp+(1-lerp)*cCircleOld[1];
        //let x = cCircle[0];
        //let y = cCircle[1];
        circle(x,canvas.height-y,serverData["circles"][myCircle][4]);
    }
    //console.log(Date.now()-myTime,"ms");
}
function fetchData()
{
    delta = Date.now();

    fetch('/data')
        .then(res => res.json())
        .then(data => setData(data));
}
setInterval(main,updateFrameTime);
setInterval(fetchData,updateDataTime);
