import { memo } from "react";
import { MonsoonScreen } from "./monsoon";
import { NightTrainScreen } from "./night-train";
import { TiffinScreen } from "./tiffin";

const screens = { monsoon: MonsoonScreen, tiffin: TiffinScreen, "night-train": NightTrainScreen };
export const Live = memo(function Live({ name }: { name: keyof typeof screens }) {
  const Screen = screens[name];
  return <Screen />;
});
