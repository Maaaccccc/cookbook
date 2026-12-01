import { Dispatch, SetStateAction, useEffect, useState } from "react";
import { api, Price } from "./api";

export function usePrices(): [Price[], Dispatch<SetStateAction<Price[]>>] {
  const [prices, setPrices] = useState<Price[]>([]);
  useEffect(() => { api.prices().then(setPrices).catch(() => {}); }, []);
  return [prices, setPrices];
}
