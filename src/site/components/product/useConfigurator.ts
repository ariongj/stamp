import { useEffect, useRef, useState } from 'react';
import { animate } from 'motion/react';
import type { Product, ProductOption } from '@/lib/types';
import { defaultOptions, regularUnitPrice, unitPrice } from '@/lib/pricing';
import { round2 } from '@/lib/utils';
import { needsQuote } from '@/site/components/quote';

/** Name on a jersey: letters (incl. Ç/Ë), space, dot and hyphen, uppercase, max 12. */
export const cleanPrintName = (v: string) =>
  v
    .toUpperCase()
    .replace(/[^A-ZÇË .\-]/g, '')
    .replace(/\s{2,}/g, ' ')
    .slice(0, 12);
/** Number on a jersey: 0–99. */
export const cleanPrintNumber = (v: string) => v.replace(/\D/g, '').slice(0, 2);

export interface PrintState {
  /** the product offers a name & number print (option `print`) */
  available: boolean;
  on: boolean;
  setOn: (on: boolean) => void;
  name: string;
  setName: (v: string) => void;
  number: string;
  setNumber: (v: string) => void;
  /** price of the print (option value `custom`) */
  delta: number;
  /** on, but nothing typed yet */
  empty: boolean;
  /** increments when the shopper tries to buy with an empty print */
  nag: number;
}

export interface Configurator {
  product: Product;
  /** selected option values (size is empty until the shopper picks it) */
  options: Record<string, string>;
  setOption: (optionId: string, valueId: string) => void;
  sizeOption?: ProductOption;
  colorOption?: ProductOption;
  /** selected size value id ('' = not chosen) */
  size: string;
  sizeLabel: string;
  /** increments every time the shopper tries to buy without a size → shake */
  sizeNag: number;
  /** true when a size is chosen (or the product has none); otherwise flags the picker */
  requireSize: () => boolean;
  /** size chosen and, when the print is on, a name or number typed — flags whatever is missing */
  validate: () => boolean;
  print: PrintState;
  /** options as they go into the cart / DM: + printName / printNumber when personalised */
  lineOptions: Record<string, string>;
  qty: number;
  setQty: (n: number) => void;
  maxQty: number;
  soldOut: boolean;
  quote: boolean;
  unitPrice: number;
  regularUnitPrice: number;
  total: number;
}

export function useConfigurator(product: Product, startPrint?: { name: string; number: string }): Configurator {
  const sizeOption = product.options.find((o) => o.id === 'size');
  const colorOption = product.options.find((o) => o.id === 'color' || o.type === 'swatch');
  const printOption = product.options.find((o) => o.id === 'print');
  const custom = printOption?.values.find((v) => v.id === 'custom') ?? printOption?.values.find((v) => (v.priceDelta ?? 0) > 0);
  const none = printOption?.values.find((v) => v.id !== custom?.id);

  // Every option starts on its first value — except the size, which the shopper must choose.
  const [options, setOptions] = useState<Record<string, string>>(() => {
    const o = defaultOptions(product);
    if (sizeOption) delete o[sizeOption.id];
    if (printOption && none) o[printOption.id] = startPrint && custom ? custom.id : none.id;
    return o;
  });
  const [qty, setQtyState] = useState(1);
  const [sizeNag, setSizeNag] = useState(0);
  const [printName, setPrintName] = useState(() => cleanPrintName(startPrint?.name ?? ''));
  const [printNumber, setPrintNumber] = useState(() => cleanPrintNumber(startPrint?.number ?? ''));
  const [printNag, setPrintNag] = useState(0);

  const soldOut = product.stock <= 0;
  const maxQty = product.stock > 0 && product.stock < 999 ? Math.max(1, Math.min(product.stock, 10)) : 10;
  const size = sizeOption ? (options[sizeOption.id] ?? '') : '';
  const sizeLabel = sizeOption?.values.find((v) => v.id === size)?.label;
  const printOn = !!printOption && !!custom && options[printOption.id] === custom.id;

  const lineOptions: Record<string, string> = { ...options };
  if (printOn) {
    if (printName.trim()) lineOptions.printName = printName.trim();
    if (printNumber) lineOptions.printNumber = printNumber;
  }

  const printEmpty = printOn && !printName.trim() && !printNumber;
  const requireSize = () => {
    if (!sizeOption || size) return true;
    setSizeNag((n) => n + 1);
    return false;
  };

  const up = unitPrice(product, options);
  return {
    product,
    options,
    setOption: (id, v) => setOptions((o) => ({ ...o, [id]: v })),
    sizeOption,
    colorOption,
    size,
    sizeLabel: sizeLabel ? (sizeLabel.sq || sizeLabel.me) : '',
    sizeNag,
    requireSize,
    validate: () => {
      const okSize = requireSize();
      if (printEmpty) setPrintNag((n) => n + 1);
      return okSize && !printEmpty;
    },
    print: {
      available: !!printOption && !!custom,
      on: printOn,
      setOn: (on) => printOption && custom && none && setOptions((o) => ({ ...o, [printOption.id]: on ? custom.id : none.id })),
      name: printName,
      setName: (v) => setPrintName(cleanPrintName(v)),
      number: printNumber,
      setNumber: (v) => setPrintNumber(cleanPrintNumber(v)),
      delta: custom?.priceDelta ?? 0,
      empty: printEmpty,
      nag: printNag,
    },
    lineOptions,
    qty,
    setQty: (n) => setQtyState(Math.min(maxQty, Math.max(1, Math.round(n) || 1))),
    maxQty,
    soldOut,
    quote: needsQuote(product),
    unitPrice: up,
    regularUnitPrice: regularUnitPrice(product, options),
    total: round2(up * qty),
  };
}

/** Smoothly tweens a number towards `value` (used for live prices). */
export function useTweenedNumber(value: number, duration = 0.5) {
  const [display, setDisplay] = useState(value);
  const current = useRef(value);
  useEffect(() => {
    if (current.current === value) return;
    const controls = animate(current.current, value, {
      duration,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => {
        current.current = v;
        setDisplay(v);
      },
    });
    return () => controls.stop();
  }, [value, duration]);
  return display;
}
