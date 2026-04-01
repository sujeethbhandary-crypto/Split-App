import * as readline from "node:readline";
import { stdin as input, stdout as output } from "node:process";

const rl = readline.createInterface({ input, output });

type ValidatorFn = (value: string) => boolean;

interface AskOptions {
  defaultAnswer?: string;
  validator?: ValidatorFn;
}

export interface Choice {
  label: string;
  value: string;
}

export const ask = async (
  question: string,
  options: AskOptions = {}
): Promise<string | undefined> => {
  const { defaultAnswer, validator } = options;

  return new Promise((resolve) => {
    const prompt = question + (defaultAnswer ? ` (${defaultAnswer})` : "");

    rl.question(prompt, (answer: string) => {
      if (validator && !validator(answer)) {
        console.log("Invalid");
        resolve(ask(question, options)); // retry
        return;
      }

      resolve(answer || defaultAnswer);
    });
  });
};

export const choose = async (
  question: string,
  choices: Choice[],
  optional?: boolean
): Promise<string | undefined> => {
  console.log(question);

  choices.forEach((choice) => {
    console.log(`${choice.value} ${choice.label}`);
  });

  const selected = await ask("Please enter your choice:", {
    validator: (input) => {
      if (optional && input.trim() === "") return true;
      return choices.some((c) => c.value === input);
    },
  });

  return selected;
};

export const close = () => {
  rl.close();
};