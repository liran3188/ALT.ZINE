import { Dispatch, useEffect, useRef } from 'react';
import { DeviceEventEmitter } from 'react-native';

import { Book } from '../types';
import { Action } from '../state/appReducer';
import { segmentText } from '../utils/textUtils';

interface BookUploadPayload {
  id: string;
  title: string;
  content: string;
}

/**
 * Listens for the native `onBookUploaded` event, paginates the raw text into
 * reader-sized segments, and adds the finished book to state.
 */
export function useBookUpload(dispatch: Dispatch<Action>): void {
  const dispatchRef = useRef(dispatch);
  dispatchRef.current = dispatch;

  useEffect(() => {
    const subscription = DeviceEventEmitter.addListener(
      'onBookUploaded',
      (payload: BookUploadPayload) => {
        const segments = segmentText(payload.content);
        const book: Book = {
          id: payload.id,
          title: payload.title,
          content: payload.content,
          segments,
          currentSegment: 0,
          totalSegments: segments.length,
          lastRead: Date.now(),
        };
        dispatchRef.current({ type: 'ADD_BOOK', book });
      },
    );
    return () => subscription.remove();
  }, []);
}
