import type { Friend } from "../model/friend.model.js";

class FriendRepository{
    private static instance:FriendRepository;
    friends:string[];

    static getInstance(){
        if(!FriendRepository.instance){
            FriendRepository.instance=new FriendRepository();
        }
        return FriendRepository.instance;
    }
    private constructor(){}

    addFriend(friend:Friend){
        this.friends.push(friend);
        console.log()
    }
}

export const FriendRepository=new FriendRepository();