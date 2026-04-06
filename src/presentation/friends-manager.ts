import { numberValidator } from "../core/validator/number.validator.js";
import type { Choice } from "./interaction-manager.js";
import { openInterractionManager } from "./interaction-manager.js";
import { FriendsController } from "../controller/friends-controller.js";
import type { iFriend } from "../model/friend.model.js";

const controller = new FriendsController();

//  Reusable validator
const requiredValidator = (input: string) => input.trim() !== "";

//  Menu options
const options: Choice[] = [
  { label: "Add Friend", value: "1" },
  { label: "Search Friend", value: "2" },
  { label: "Update Friend", value: "3" },
  { label: "Remove Friend", value: "4" },
  { label: "Exit", value: "5" },
];

const { ask, choose, close } = openInterractionManager();

//  Helper to print friends
const printFriends = (friends: iFriend[]) => {
  friends.forEach((f, i) => {
    console.log(`${i + 1}. ${f.name} | ${f.email} | ${f.phone}`);
  });
};

//  Add Friend
const addFriend = async () => {
  console.log("\n--- Add Friend ---\n");

  const name = await ask("Enter friend name:", {
    validator: requiredValidator,
  });
  const email = await ask("Enter friend email:", {
    validator: requiredValidator,
  });
  const phone = await ask("Enter friend phone:", {
    validator: requiredValidator,
  });
  const openingBalance = await ask(
    "Enter opening balance (positive = you are owed, negative = you owe):",
    { defaultAnswer: "0", validator: numberValidator },
  );

  const friend: iFriend = {
    id: Date.now().toString(),
    name: name!,
    email: email!,
    phone: phone!,
    balance: Number(openingBalance),
  };

  const result = await controller.addFriend(friend);

  if (!result.success) {
    console.log("\n " + result.message + "\n");
    return;
  }

  console.log(`\n Friend added: ${name}, ${email}, ${phone}\n`);
};

//  Search Friend
const searchFriend = async () => {
  console.log("\n--- Search Friend ---\n");

  while (true) {
    const query = await ask("Enter name/email/phone (or 'q' to quit):", {
      validator: requiredValidator,
    });

    if (!query || query.toLowerCase() === "q") return;

    const result = controller.searchFriends(query, { offset: 0, limit: 5 });

    if (!result.success || !result.data) {
      console.log("\n " + result.message + "\n");
      continue;
    }

    const { friends, total } = result.data;
    console.log(`\nTotal Results: ${total}\n`);

    if (friends.length === 0) {
      console.log("No friends found. Try again or press 'q' to quit.\n");
      continue;
    }

    printFriends(friends);
    console.log("\nSearch again or press 'q' to go back.\n");
  }
};

//  Update Friend
const updateFriendFlow = async () => {
  console.log("\n--- Update Friend ---\n");

  const query = await ask("Search friend:", { validator: requiredValidator });
  if (!query) return;

  const result = await controller.searchFriends(query, { offset: 0, limit: 5 });

  if (!result.success || !result.data || result.data.friends.length === 0) {
    console.log("\n No friends found\n");
    return;
  }

  const { friends } = result.data;
  printFriends(friends);

  const index = await ask("Select friend number:", {
    validator: numberValidator,
  });
  const selected = friends[Number(index) - 1];
  if (!selected) {
    console.log("\n Invalid selection\n");
    return;
  }

  const name = await ask(`Enter name (${selected.name}):`);
  const email = await ask(`Enter email (${selected.email}):`);
  const phone = await ask(`Enter phone (${selected.phone}):`);
  const balance = await ask(`Enter balance (${selected.balance}):`, {
    validator: numberValidator,
  });

  const updatedData: Partial<iFriend> = {
    name: name || selected.name,
    email: email || selected.email,
    phone: phone || selected.phone,
    balance: balance ? Number(balance) : selected.balance,
  };

  const updateResult = await controller.updateFriend(selected.id, updatedData);

  if (!updateResult.success) {
    console.log("\n " + updateResult.message + "\n");
    return;
  }

  console.log("\n Friend updated successfully\n");
};

//  Delete Friend
const deleteFriendFlow = async () => {
  console.log("\n--- Delete Friend ---\n");

  const query = await ask("Search friend:", { validator: requiredValidator });
  if (!query) return;

  const result = await controller.searchFriends(query, { offset: 0, limit: 5 });

  if (!result.success || !result.data || result.data.friends.length === 0) {
    console.log("\n No friends found\n");
    return;
  }

  const { friends } = result.data;
  printFriends(friends);

  const index = await ask("Select friend number:", {
    validator: numberValidator,
  });
  const selected = friends[Number(index) - 1];
  if (!selected) {
    console.log("\n Invalid selection\n");
    return;
  }

  const confirm = await ask(
    `Are you sure you want to delete ${selected.name}? (y/n):`,
  );
  if (confirm?.toLowerCase() !== "y") {
    console.log("\n Delete cancelled\n");
    return;
  }

  const deleteResult = await controller.deleteFriend(selected.id);
  if (!deleteResult.success) {
    console.log("\n " + deleteResult.message + "\n");
    return;
  }

  console.log("\n Friend deleted successfully\n");
};

//  Main Manager
export const manageFriends = async () => {
  console.log("\n=== Friend Management System ===\n");

  while (true) {
    const choice = await choose("What do you want to do?", options, false);
    if (!choice) {
      console.log("\n Invalid choice. Please try again.\n");
      continue;
    }

    switch (choice.value) {
      case "1":
        await addFriend();
        break;
      case "2":
        await searchFriend();
        break;
      case "3":
        await updateFriendFlow();
        break;
      case "4":
        await deleteFriendFlow();
        break;
      case "5":
        console.log("\n Exiting...\n");
        close();
        return;
    }
  }
};
