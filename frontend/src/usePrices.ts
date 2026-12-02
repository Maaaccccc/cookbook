import { Dispatch, SetStateAction, useEffect, useState } from "react";
import { api, Price } from "./api";
import { useLiveTick } from "./live";

export function usePrices(): [Price[], Dispatch<SetStateAction<Price[]>>] {
  const [prices, setPrices] = useState<Price[]>([]);
  const live = useLiveTick();
  useEffect(() => { api.prices().then(setPrices).catch(() => {}); }, [live]);
  return [prices, setPrices];
}
