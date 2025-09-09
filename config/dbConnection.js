const monggose = require('mongoose')
const connectDb = async()=>{
    try {
        const connect = await monggose.connect(process.env.CONNECTION_STRING)
        console.log("Connection extablished", connect.connection.base)
        
    } catch (error) {
        console.log(error)
        process.exit(1)
        
    }
}
module.exports = connectDb