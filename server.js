const express = require('express');
const path = require('path');
const http = require('http');
const formatMessage = require('./utils/messages')
const { userJoin, getCurrentUser, userLeave, getRoomUsers} = require('./utils/users')

const socketio = require('socket.io')


const app = express();
const server = http.createServer(app);
const io = socketio(server)

//Set static folder
app.use(express.static(path.join(__dirname, 'public')));
const botName = 'Chat Bot'

//run when client connects

io.on('connection', (socket) => {

socket.on('joinRoom', ({ username, room})=>{


    const user = userJoin(socket.id, username, room)

    socket.join(user.room);

     //welcome current user
     socket.emit('message', formatMessage(botName, 'Welcome to Chatcord!'));

     //Broacast when a user connects
     socket.broadcast.to(user.room).emit
     ('message',formatMessage(botName,`${user.username} has joined the chat` ) );
 
    //send users and room info

    io.to(user.room).emit('roomUsers', {
        room: user.room,
        users: getRoomUsers(user.room)
    })


})

    console.log("New WS Connection...");

   
    //runs when client disconnects
    socket.on('disconnect', ()=> {
        const user = userLeave(socket.id)
        // io.emit('message', formatMessage(botName,`A ${user.username} has left the chat` ));


        if(user){


            io.to(user.room).emit('message', formatMessage(botName, ` ${user.username} has left the chat`))
            //send users and room info
        io.to(user.room).emit('roomUsers', {
            room: user.room,
            users: getRoomUsers(user.room)
        })
            
        }
    
    })

    //Listern for chat message

    socket.on('chatMessage', (msg)=> {
        const user = getCurrentUser(socket.id);

        io.emit('message', formatMessage(user.username, msg))

        
        
    })
    
})


const PORT = 3000 || process.env.PORT;
server.listen(PORT, ()=> console.log(`Server running on port ${PORT}`))