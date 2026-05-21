const express = require('express');
const requestRouter = express.Router();

const { userAuth } = require('../middlewares/auth');
const ConnectionRequest = require('../models/connectionRequest');

const User = require('../models/user');


requestRouter.post(
    "/send/:status/:toUserId", 
    userAuth, 
    async (req, res) => {
        try{
            const fromUserId = req.user._id;
            const toUserId = req.params.toUserId;
            const status = req.params.status;

            //Only One type of connection request 
            const allowedStatus = ["ignored","interested"];
            if(!allowedStatus.includes(status)){
                return res.status(400).json({
                    message: "Invalid status type"+status
                });
            }


            const toUser = await User.findById(toUserId);
            if(!toUser){
                return res.status(404).json({
                    message: "User not found",
                })
            }

            const existingConnectionRequest = await ConnectionRequest.findOne({
               $or: [
                {fromUserId, toUserId },
                {fromUserId: toUserId, toUserId:fromUserId},
               ],
            });
            if(existingConnectionRequest){
                return res
                .status(400)
                .json({message: "Connection request already exists between these users"});
            }

            const connectionRequest = new ConnectionRequest({
                fromUserId,
                toUserId,
                status,
            });


            const data = await connectionRequest.save();

            res.json({
                message: req.user.firstName + " sent "+ status + " request to "+ toUser.firstName,
                data,
            });
        }
        catch(err){
            res.status(400).send("ERROR: "+ err.message);
        }
    
});

requestRouter.post(
    "/review/:status/:requestId", userAuth, 
    async (req,res) => {

        try{
            const loggedInUser = req.user;
            const { status, requestId } = req.params;
            
            const allowedStatus = ["accepted", "rejected"];
            if(!allowedStatus.includes(status)){
                return res.status(400).json({
                    message: "Invalid Status type"
                });
            }

            const connectionRequest = await ConnectionRequest.findOne({
                _id: requestId,
                toUserId: loggedInUser._id,
                status: "interested",
            });
            if(!connectionRequest) {
                return res
                .status(404)
                .json({message: "Connection request not found"});
            }
 
            connectionRequest.status =status;
            const data = await connectionRequest.save();

            res.json({
                message: loggedInUser.firstName + " has "+ status + " connection request",
                data,
            })


        }catch(err){
            res.status(400).send("ERROR: "+err.message);
        }
        
});
    

module.exports = requestRouter;