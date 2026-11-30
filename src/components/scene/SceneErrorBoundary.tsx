'use client';

import React from 'react';
import type { CanVariant } from '@/types/showcase';
import { CanFallbackVisual } from './CanFallbackVisual';

export const WEBGL_FALLBACK_MESSAGE =
  'Interactive 3D view unavailable on this device. Showing static studio preview.';

export function detectWebGLSupport(): boolean {
  if (typeof document === 'undefined') {
    return false;
  }
  try {
    const canvas = document.createElement('canvas');
    const context =
      canvas.getContext('webgl2') || canvas.getContext('webgl');
    return context !== null && context !== undefined;
  } catch {
    return false;
  }
}

export interface SceneErrorBoundaryProps {
  variant: CanVariant;
  frosted: boolean;
  children: React.ReactNode;
}

interface SceneErrorBoundaryState {
  hasError: boolean;
  webglStatus: 'pending' | 'supported' | 'unsupported';
  retryKey: number;
}

export class SceneErrorBoundary extends React.Component<
  SceneErrorBoundaryProps,
  SceneErrorBoundaryState
> {
  constructor(props: SceneErrorBoundaryProps) {
    super(props);
    this.state = {
      hasError: false,
      webglStatus: 'pending',
      retryKey: 0,
    };
  }

  static getDerivedStateFromError(): Partial<SceneErrorBoundaryState> {
    return { hasError: true };
  }

  componentDidMount(): void {
    const supported = detectWebGLSupport();
    this.setState({
      webglStatus: supported ? 'supported' : 'unsupported',
    });
  }

  componentDidCatch(): void {
    // Runtime WebGL errors transition gracefully to CanFallbackVisual
  }

  private handleRetry = (): void => {
    const supported = detectWebGLSupport();
    this.setState((prev) => ({
      hasError: false,
      webglStatus: supported ? 'supported' : 'unsupported',
      retryKey: prev.retryKey + 1,
    }));
  };

  render(): React.ReactNode {
    const { variant, frosted, children } = this.props;
    const { hasError, webglStatus, retryKey } = this.state;

    if (hasError || webglStatus === 'unsupported') {
      return (
        <CanFallbackVisual
          variant={variant}
          frosted={frosted}
          statusMessage={WEBGL_FALLBACK_MESSAGE}
          onRetry={this.handleRetry}
        />
      );
    }

    if (webglStatus === 'pending') {
      return null;
    }

    return <React.Fragment key={retryKey}>{children}</React.Fragment>;
  }
}
