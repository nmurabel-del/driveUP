// Les formulaires appellent les vraies actions du site ; ici elles s'exécutent dans le navigateur.
import * as real from "../../lib/actions";
import { save } from "../storage";
import { navigate, Redirect } from "./router";

const local = <A extends (...a: any[]) => Promise<any>>(fn: A) => (async (...a: any[]) => {
  try { return await fn(...a); } catch (e) { if (e instanceof Redirect) { navigate(e.to); return; } throw e; } finally { await save(); }
}) as A;
export const signUp = local(real.signUp), signIn = local(real.signIn), signOut = local(real.signOut), updateProfile = local(real.updateProfile),
  saveCar = local(real.saveCar), setCarStatus = local(real.setCarStatus), deleteCar = local(real.deleteCar), markRented = local(real.markRented), returnCar = local(real.returnCar), createRequest = local(real.createRequest),
  sendMessage = local(real.sendMessage), answerRequest = local(real.answerRequest), leaveReview = local(real.leaveReview);
