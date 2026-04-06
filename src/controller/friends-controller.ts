import type { PageOptions } from "../core/pagination/paginator.js";
import type { ReturnModel } from "../core/pagination/return-type.js";
import type { iFriend } from "../model/friend.model.js";
import { FriendsRepository } from "../repository/friend.repository.js";

export class FriendsController {
  private repo = FriendsRepository.getInstance();

  //  Normalize helpers
  private normalizeEmail(email: string) {
    return email.trim().toLowerCase();
  }

  private normalizePhone(phone: string) {
    return phone.replace(/\D/g, "");
  }

  // Check if email exists
  private async checkEmailExists(email: string, excludeId?: string) {
    return this.repo
      .getAllFriends()
      .some(
        (f) =>
          f.id !== excludeId &&
          this.normalizeEmail(f.email) === this.normalizeEmail(email),
      );
  }

  // Check if phone exists
  private async checkPhoneExists(phone: string, excludeId?: string) {
    return this.repo
      .getAllFriends()
      .some(
        (f) =>
          f.id !== excludeId &&
          this.normalizePhone(f.phone) === this.normalizePhone(phone),
      );
  }

  // Add Friend
  async addFriend(friend: iFriend) {
    if (await this.checkEmailExists(friend.email))
      return { success: false, message: "Email already exists" };
    if (await this.checkPhoneExists(friend.phone))
      return { success: false, message: "Phone already exists" };

    await this.repo.addFriend(friend);
    return {
      success: true,
      data: friend,
      message: "Friend added successfully",
    };
  }
  searchFriends(
    query: string,
    pageOptions: PageOptions = { offset: 0, limit: 10 },
  ): ReturnModel<{ friends: iFriend[]; total: number }> {
    const trimmedQuery = query.trim();
    if (!trimmedQuery) {
      return { success: false, message: "Search query cannot be empty" };
    }

    // Pass the object directly to the repo
    const result = this.repo.searchFriends(trimmedQuery, pageOptions);

    return {
      success: true,
      data: { friends: result.data, total: result.total },
      ...(result.total === 0 && { message: "No friends found" }),
    };
  }

  //  Update Friend
  async updateFriend(id: string, updatedData: Partial<iFriend>) {
    const existing = this.repo.getAllFriends().find((f) => f.id === id);
    if (!existing) return { success: false, message: "Friend not found" };

    //  Prevent duplicate email
    if (
      updatedData.email &&
      this.normalizeEmail(updatedData.email) !==
        this.normalizeEmail(existing.email) &&
      (await this.checkEmailExists(updatedData.email, id))
    ) {
      return { success: false, message: "Email already exists" };
    }

    //  Prevent duplicate phone
    if (
      updatedData.phone &&
      this.normalizePhone(updatedData.phone) !==
        this.normalizePhone(existing.phone) &&
      (await this.checkPhoneExists(updatedData.phone, id))
    ) {
      return { success: false, message: "Phone already exists" };
    }

    //  Merge manually to avoid Row index signature issue
    const updated: iFriend = {
      id: existing.id,
      name: updatedData.name ?? existing.name,
      email: updatedData.email ?? existing.email,
      phone: updatedData.phone ?? existing.phone,
      balance: updatedData.balance ?? existing.balance,
    };

    const success = await this.repo.updateFriend(id, updated);
    return success
      ? { success: true, data: updated, message: "Friend updated successfully" }
      : { success: false, message: "Update failed" };
  }

  //  Delete Friend
  async deleteFriend(id: string) {
    const exists = this.repo.getAllFriends().find((f) => f.id === id);
    if (!exists) return { success: false, message: "Friend not found" };

    const success = await this.repo.deleteFriend(id);
    return success
      ? { success: true, message: "Friend deleted successfully" }
      : { success: false, message: "Delete failed" };
  }
}
