import React from 'react';

export function classNames(...classes: (string | undefined | null | false)[]) {
  return classes.filter(Boolean).join(' ');
}

/**
 * Sanitizes a string to be used safely as a filename.
 * Removes directory traversal characters and invalid path characters.
 */
export function sanitizeFileName(name: string): string {
  // Remove any character that isn't alphanumeric, dash, underscore, or dot
  return name.replace(/[^a-zA-Z0-9.\-_]/g, '_');
}
