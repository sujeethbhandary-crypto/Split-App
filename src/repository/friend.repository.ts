import type { iFriend } from "../model/friend.model.js";
import type { PageOptions } from "../core/pagination/paginator.js";
import { AppDBManager } from "../db/db-manager.js";

export class FriendsRepository {
  private static instance: FriendsRepository;
  private dbManager = AppDBManager.getInstance();

  private constructor() {}

  static getInstance(): FriendsRepository {
    if (!FriendsRepository.instance) {
      FriendsRepository.instance = new FriendsRepository();
    }
    return FriendsRepository.instance;
  }

  //  Access friends table dynamically
  private get friends(): iFriend[] {
    return this.dbManager.getDB().table("friends");
  }

  //  Add Friend
  async addFriend(friend: iFriend): Promise<void> {
    this.friends.push(friend);
    await this.dbManager.save();
    console.log("Friend added to repository", friend);
  }

  //  Get all Friends
  getAllFriends(): iFriend[] {
    return this.friends;
  }

  //  Find Friend by email
  async findFriendByEmail(email: string): Promise<iFriend | undefined> {
    return this.friends.find((f) => f.email === email);
  }

  //  Find Friend by phone
  async findFriendByPhone(phone: string): Promise<iFriend | undefined> {
    return this.friends.find((f) => f.phone === phone);
  }

  //  Search with pagination
  searchFriends(query: string, pageOptions?: PageOptions) {
    const lowerQuery = query.toLowerCase();
    const offset = pageOptions?.offset ?? 0;
    const limit = pageOptions?.limit ?? 10;

    const filtered = this.friends.filter((friend) => {
      return (
        friend.name.toLowerCase().includes(lowerQuery) ||
        friend.email.toLowerCase().includes(lowerQuery) ||
        friend.phone.includes(lowerQuery)
      );
    });

    return {
      total: filtered.length,
      data: filtered.slice(offset, offset + limit),
    };
  }

  //  Update Friend
  async updateFriend(id: string, updated: iFriend): Promise<boolean> {
    const index = this.friends.findIndex((f) => f.id === id);
    if (index === -1) return false;

    this.friends[index] = updated;
    await this.dbManager.save();
    return true;
  }

  //  Delete Friend
  async deleteFriend(id: string): Promise<boolean> {
    const index = this.friends.findIndex((f) => f.id === id);
    if (index === -1) return false;

    this.friends.splice(index, 1);
    await this.dbManager.save();
    return true;
  }
}
