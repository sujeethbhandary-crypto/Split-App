import { manageFriends } from "./src/presentation/friends-manager.js";

const run = async () => {
  console.log("Starting app...");
  await manageFriends();
};

run();
