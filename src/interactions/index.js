import { scratch, pearlScratch } from "./scratch.js";
import { unwrap } from "./unwrap.js";
import { envelope } from "./envelope.js";
import { quiz, quizTwentyOne } from "./quiz.js";
import { bubbles, bubblesEighteen } from "./bubbles.js";
import { bouquet } from "./bouquet.js";
import { hearts } from "./hearts.js";
import { voucherEnvelope } from "./voucher-envelope.js";
import { candle } from "./candle.js";
import { candleLight } from "./candle-light.js";
import { luckMachine } from "./luck-machine.js";
import { ribbonPull } from "./ribbon-pull.js";
import { paperLayers } from "./paper-layers.js";
import { photoPuzzle } from "./photo-puzzle.js";
import { fortuneWheel } from "./fortune-wheel.js";
import { tearWrapper } from "./tear-wrapper.js";
import { slideCover } from "./slide-cover.js";
import { secretDate } from "./secret-date.js";
import { giftBox } from "./gift-box.js";
import { futureLetter } from "./future-letter.js";
import "./interactions.css";

const games = new Map(Object.entries({ scratch, unwrap, envelope, quiz, bubbles, hearts, candle, "candle-light": candleLight, "quiz-twenty-one": quizTwentyOne, "luck-machine": luckMachine, "ribbon-pull": ribbonPull, "paper-layers": paperLayers, "photo-puzzle": photoPuzzle, "fortune-wheel": fortuneWheel, "scratch-pearl": pearlScratch, "tear-wrapper": tearWrapper, "slide-cover": slideCover, "secret-date": secretDate, "bubbles-eighteen": bubblesEighteen, bouquet, "gift-box": giftBox, "future-letter": futureLetter, "voucher-envelope": voucherEnvelope }));

// Games receive no storage or date API. Completion hands the decision back
// to the caller, which validates the date before revealing.
export function startInteraction(item, modal, trigger, onReveal, options = {}) {
  const game = games.get(item.interactionType);
  if (!game) return false;
  modal.open({
    eyebrow: `DICIEMBRE · DÍA ${String(item.day).padStart(2, "0")}`,
    title: item.interactionTitle || game.title,
    message: item.interactionInstruction || game.instruction,
    content: `<div class="game-body"></div>`,
    theme: `game-dialog scene-${item.interactionType}`,
    trigger,
  });
  const dialog = modal.element;
  const root = dialog.querySelector(".game-body");
  const controller = new AbortController();
  const { signal } = controller;
  const finish = () => {
    if (signal.aborted || !dialog.open || !root.isConnected) return;
    if (!game.persistInScene) controller.abort();
    onReveal();
  };
  dialog.addEventListener("close", () => controller.abort(), { once: true, signal });
  game.mount(root, { item, finish, signal, ...options });
  return true;
}
