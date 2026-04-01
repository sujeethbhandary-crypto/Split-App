export class FriendsController{
    checkEamilExists(email:string){
        return false;
    }
    checkPhoneExists(phone:string){
        return false;
    }

    addFriend(friend:Friend){
        console.log("Add friend to the Database...",friend)
    }
}