import type { ValidatorFn } from "../../../presentation/interaction.manager.js";

export const numberValidator: ValidatorFn = (inout: string) => {
    return !isNaN(+inout);
}