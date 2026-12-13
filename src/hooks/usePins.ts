import { useEffect, useState } from 'react';
import type { PinReader } from '../domain/interfaces';
import type { Pin } from '../domain/types';
import { staticPinReader } from '../data/staticReaders';

export function usePins(reader: PinReader = staticPinReader) {
  const [pins, setPins] = useState<Pin[]>([]);
  useEffect(() => {
    reader.load().then(setPins);
  }, [reader]);
  return pins;
}
