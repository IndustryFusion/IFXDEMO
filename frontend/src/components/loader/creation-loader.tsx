import React, { useState, useEffect, useCallback, useMemo } from 'react';
import '@/styles/loading-circle.css';
import { useTranslation } from "next-i18next";
import { Button } from 'primereact/button';
import SettingsDialog from '../settings/settings-dialog';
import { useRouter } from "next/router";

interface BatchData {
  serialRangeFrom: string;
  serialRangeTo: string;
  batchNumber: string;
  productionDate: string | Date | null;
  bestBeforeDate: string | Date | null;
  periodAfterOpening: number | null;
}

interface LoaderBatchCreationProps {
  batches: BatchData[];
  responseReceived?: boolean;
  successCount?: number;
  failureCount?: number;
  errorMessage?: string; 
}

const LoaderCreation: React.FC<LoaderBatchCreationProps> = ({ 
  batches, 
  responseReceived = true,
  successCount,
  failureCount,
  errorMessage
}) => {
  const [progress, setProgress] = useState(0);
  const [currentBatchIndex, setCurrentBatchIndex] = useState(0);
  const [hasDroppedAt30, setHasDroppedAt30] = useState(false);
  const [hasDroppedAt50, setHasDroppedAt50] = useState(false);
  const [hasDroppedAt60, setHasDroppedAt60] = useState(false);
  const [hasDroppedAt70, setHasDroppedAt70] = useState(false);
  const [hasDroppedTo50, setHasDroppedTo50] = useState(false);
  const [lastDropTime, setLastDropTime] = useState(0);
  const[eventlogs, setEventLogs] = useState(false);
  const router = useRouter();
  const { t } = useTranslation("asset");

  // Progress thresholds
  const FAST_PROGRESS_THRESHOLD = 30;
  const MEDIUM_PROGRESS_THRESHOLD = 60;
  const SLOW_PROGRESS_THRESHOLD = 70;
  const FLUCTUATION_TRIGGER = 75; // The point where we drop to 50%
  const FLUCTUATION_MAX = 80;
  const PROGRESS_COMPLETE = 100;
  
  // Timing configuration
  const FAST_INTERVAL = 100; // ms - for initial fast progress (0-30%)
  const MEDIUM_INTERVAL = 300; // ms - for medium progress (30-60%)
  const SLOW_INTERVAL = 500; // ms - for slow progress (60-70%)
  const FLUCTUATION_INTERVAL = 800; // ms - for fluctuation (70-80%)
  const COMPLETION_INCREMENT = 4;
  const COMPLETION_INTERVAL = 50; // ms
  
  // Increment values
  const FAST_INCREMENT = 1.2;
  const MEDIUM_INCREMENT = 0.5;
  const SLOW_INCREMENT = 0.2;
  const FLUCTUATION_INCREMENT = 0.7;
  const RECOVERY_INCREMENT = 1.0; // Faster increment when recovering from 50% drop

  const calculateBatchSize = useCallback((serialRangeFrom: string, serialRangeTo: string): number => {
    try {
      if (!serialRangeFrom || !serialRangeTo) return 5;
      
      const from = parseInt(serialRangeFrom.replace(/\D/g, ''));
      const to = parseInt(serialRangeTo.replace(/\D/g, ''));
      
      if (!isNaN(from) && !isNaN(to) && to >= from) {
        return to - from + 1;
      }

      const fromAlpha = serialRangeFrom.replace(/[0-9]/g, '');
      const fromNum = parseInt(serialRangeFrom.replace(/\D/g, ''));
      const toAlpha = serialRangeTo.replace(/[0-9]/g, '');
      const toNum = parseInt(serialRangeTo.replace(/\D/g, ''));
      
      if (fromAlpha === toAlpha && !isNaN(fromNum) && !isNaN(toNum)) {
        return toNum - fromNum + 1;
      }
      
      return 5; // Default if parsing fails
    } catch {
      return 5; // Default for any unexpected errors
    }
  }, []);

  const totalAssets = useMemo(() => {
    if (!batches || batches.length === 0) return 0;
    
    return batches.reduce((sum, batch) => {
      return sum + calculateBatchSize(batch.serialRangeFrom, batch.serialRangeTo);
    }, 0);
  }, [batches, calculateBatchSize]);

  const determineBatchIndex = useCallback((progressPercentage: number): number => {
    if (!batches || batches.length === 0) return 0;
    if (batches.length === 1) return 0;
    
    const progressRatio = progressPercentage / FLUCTUATION_MAX;
    const expectedAssetsProcessed = Math.floor(progressRatio * totalAssets);
    
    let runningTotal = 0;
    let currentBatch = 0;
    
    for (let i = 0; i < batches.length; i++) {
      const batchSize = calculateBatchSize(
        batches[i].serialRangeFrom, 
        batches[i].serialRangeTo
      );
      
      runningTotal += batchSize;
      
      if (expectedAssetsProcessed <= runningTotal) {
        currentBatch = i;
        break;
      }
    }
    
    return currentBatch;
  }, [batches, totalAssets, calculateBatchSize]);

  const handleNavigateToLogs = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    setEventLogs(true);
  };

  const handleNavigateBack = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    router.push("/asset-overview")
  }

  const renderResults = useCallback(() => {
    if (!responseReceived) return ;
    return (
      <div className="results-container">
        {successCount !=null && failureCount != null && (
        <div className="results-summary grid">
          <div className="results-success">
            <p className="text-success">
              <span className="count-success font-semibold">{successCount}</span> {t("asset:assetsCreatedSuccessfully")}
            </p>
          </div>
          <div className="results-failure">
            <p className="text-failure">
              <span className="count-failure font-semibold">{failureCount}</span> {t("asset:assetsFailedToCreate")}
            </p>
          </div>
        </div>
        )}
         {errorMessage && (
          <div className="error-message mt-3">
            <p className="text-failure">
              <span className="font-semibold">{t("asset:error")}: </span>{errorMessage}
            </p>
          </div>
        )}
        <div className="loader-buttons-batch">
          <Button
           type="button"
            onClick={handleNavigateToLogs}
            className="global-button"
          >
            {t("asset:viewLogs")}
          </Button>
          <Button
            type="button"
            onClick={handleNavigateBack}
            className="global-button is-grey back-button"
          >
            {t("asset:back")}
          </Button>
        </div>
      </div>
    );
  }, [successCount, failureCount]);
  
  const handleImmediateCompletion = useCallback(() => {
    if (responseReceived && progress < PROGRESS_COMPLETE) {
      setProgress(PROGRESS_COMPLETE);
      return true; 
    }
    return false;
  }, [responseReceived, progress]);

  // Fast progress phase (0-30%)
  const startFastProgressInterval = useCallback(() => {
    if (!batches || batches.length === 0) return null;
    if (progress >= FAST_PROGRESS_THRESHOLD || responseReceived) return null;
    
    return setInterval(() => {
      setProgress(prevProgress => {
        if (prevProgress >= FAST_PROGRESS_THRESHOLD || responseReceived) {
          // If we've reached 30% and haven't done the drop yet, do it now
          if (prevProgress >= FAST_PROGRESS_THRESHOLD && !hasDroppedAt30) {
            setHasDroppedAt30(true);
            return Math.max(FAST_PROGRESS_THRESHOLD - 10, 0);
          }
          return prevProgress;
        }
      
        const newProgress = Math.min(prevProgress + FAST_INCREMENT, FAST_PROGRESS_THRESHOLD);
        
        const newBatchIndex = determineBatchIndex(newProgress);
        if (currentBatchIndex !== newBatchIndex) {
          setCurrentBatchIndex(newBatchIndex);
        }
        
        return newProgress;
      });
    }, FAST_INTERVAL);
  }, [batches, progress, responseReceived, determineBatchIndex, currentBatchIndex, hasDroppedAt30]);

  // Medium progress phase (30-60%)
  const startMediumProgressInterval = useCallback(() => {
    if (!batches || batches.length === 0) return null;
    if (progress < FAST_PROGRESS_THRESHOLD - 10 || progress >= MEDIUM_PROGRESS_THRESHOLD || responseReceived) return null;
    
    return setInterval(() => {
      setProgress(prevProgress => {
        if (prevProgress < FAST_PROGRESS_THRESHOLD - 10 || prevProgress >= MEDIUM_PROGRESS_THRESHOLD || responseReceived) {
          // If we've reached 50% and haven't done the drop yet, do it now
          if (prevProgress >= 50 && !hasDroppedAt50) {
            setHasDroppedAt50(true);
            return Math.max(50 - 10, FAST_PROGRESS_THRESHOLD - 10);
          }
          return prevProgress;
        }
      
        const newProgress = Math.min(prevProgress + MEDIUM_INCREMENT, MEDIUM_PROGRESS_THRESHOLD);
        
        const newBatchIndex = determineBatchIndex(newProgress);
        if (currentBatchIndex !== newBatchIndex) {
          setCurrentBatchIndex(newBatchIndex);
        }
        
        return newProgress;
      });
    }, MEDIUM_INTERVAL);
  }, [batches, progress, responseReceived, determineBatchIndex, currentBatchIndex, hasDroppedAt50]);

  // Slow progress phase (60-70%)
  const startSlowProgressInterval = useCallback(() => {
    if (!batches || batches.length === 0) return null;
    if (progress < MEDIUM_PROGRESS_THRESHOLD || progress >= SLOW_PROGRESS_THRESHOLD || responseReceived) return null;
    
    return setInterval(() => {
      setProgress(prevProgress => {
        if (prevProgress < MEDIUM_PROGRESS_THRESHOLD || prevProgress >= SLOW_PROGRESS_THRESHOLD || responseReceived) {
          return prevProgress;
        }
        
        // If we've reached 60% and haven't done the drop yet, do it now
        if (prevProgress >= 60 && !hasDroppedAt60) {
          setHasDroppedAt60(true);
          return Math.max(60 - 10, MEDIUM_PROGRESS_THRESHOLD);
        }
      
        // Increase by 2% after the 60% drop as specified
        const incrementValue = hasDroppedAt60 ? 2 : SLOW_INCREMENT;
        const newProgress = Math.min(prevProgress + incrementValue, SLOW_PROGRESS_THRESHOLD);
        
        const newBatchIndex = determineBatchIndex(newProgress);
        if (currentBatchIndex !== newBatchIndex) {
          setCurrentBatchIndex(newBatchIndex);
        }
        
        return newProgress;
      });
    }, SLOW_INTERVAL);
  }, [batches, progress, responseReceived, determineBatchIndex, currentBatchIndex, hasDroppedAt60]);

  // Fluctuation phase (70-80% with drop to 50%)
  const startFluctuationInterval = useCallback(() => {
    if (!batches || batches.length === 0) return null;
    if (progress < SLOW_PROGRESS_THRESHOLD - 5 || responseReceived) return null; // Start slightly before 70%
    
    const DROP_INTERVAL = 5000; // Time between drops in ms
    
    return setInterval(() => {
      setProgress(prevProgress => {
        if (responseReceived) {
          return prevProgress;
        }
        
        // Initial 70% drop - don't stop at 70%, immediately process this
        if (prevProgress >= SLOW_PROGRESS_THRESHOLD && !hasDroppedAt70) {
          setHasDroppedAt70(true);
          return Math.max(SLOW_PROGRESS_THRESHOLD - 10, 50); // Drop to 60%
        }
        
        // Continue moving up after initial drop
        if (hasDroppedAt70 && !hasDroppedTo50 && prevProgress < FLUCTUATION_TRIGGER) {
          return prevProgress + FLUCTUATION_INCREMENT;
        }
        
        // Drop to 50% when reaching 75%
        if (prevProgress >= FLUCTUATION_TRIGGER && !hasDroppedTo50) {
          setHasDroppedTo50(true);
          setLastDropTime(Date.now());
          return 50; // Drop directly to 50%
        }
        
        // After the 50% drop, steadily increase back up
        if (hasDroppedTo50 && prevProgress < FLUCTUATION_MAX) {
          const newProgress = Math.min(prevProgress + RECOVERY_INCREMENT, FLUCTUATION_MAX);
          
          // If we reach FLUCTUATION_MAX, reset the drop flag so it can happen again
          if (newProgress >= FLUCTUATION_MAX) {
            const currentTime = Date.now();
            // Only reset if enough time has passed since the last drop
            if (currentTime - lastDropTime > DROP_INTERVAL) {
              setHasDroppedTo50(false);
            }
          }
          
          const newBatchIndex = determineBatchIndex(newProgress);
          if (currentBatchIndex !== newBatchIndex) {
            setCurrentBatchIndex(newBatchIndex);
          }
          
          return newProgress;
        }
        
        // Default behavior - ensure we're always moving
        // If we're at max and waiting for the drop interval, slowly decrease
        if (prevProgress >= FLUCTUATION_MAX) {
          return Math.max(prevProgress - 0.2, FLUCTUATION_MAX - 2);
        }
        
        // In all other cases, ensure we're moving up
        return prevProgress + FLUCTUATION_INCREMENT;
      });
    }, FLUCTUATION_INTERVAL);
  }, [
    batches, 
    progress, 
    responseReceived, 
    determineBatchIndex,
    currentBatchIndex, 
    hasDroppedAt70, 
    hasDroppedTo50, 
    lastDropTime
  ]);

  // Final completion phase
  const startCompletionInterval = useCallback(() => {
    if (!responseReceived) return null;
    if (progress >= PROGRESS_COMPLETE) return null;
    
    return setInterval(() => {
      setProgress(prevProgress => {
        const newProgress = prevProgress + COMPLETION_INCREMENT;
        
        if (newProgress >= PROGRESS_COMPLETE) {
          return PROGRESS_COMPLETE;
        }
        
        return newProgress;
      });
    }, COMPLETION_INTERVAL);
  }, [responseReceived, progress]);

  useEffect(() => {
    if (!batches || batches.length === 0) return;
    
    if (handleImmediateCompletion()) return;
    
    const fastInterval = startFastProgressInterval();
    const mediumInterval = startMediumProgressInterval();
    const slowInterval = startSlowProgressInterval();
    const fluctuationInterval = startFluctuationInterval();
    const completionInterval = startCompletionInterval();
    
    return () => {
      if (fastInterval) clearInterval(fastInterval);
      if (mediumInterval) clearInterval(mediumInterval);
      if (slowInterval) clearInterval(slowInterval);
      if (fluctuationInterval) clearInterval(fluctuationInterval);
      if (completionInterval) clearInterval(completionInterval);
    };
  }, [
    batches, 
    handleImmediateCompletion, 
    startFastProgressInterval, 
    startMediumProgressInterval,
    startSlowProgressInterval,
    startFluctuationInterval,
    startCompletionInterval,
    progress,
    responseReceived
  ]);

  useEffect(() => {
    // Check if progress is stagnant
    if (!responseReceived && batches && batches.length > 0) {
      const stagnationTimer = setTimeout(() => {
        setProgress(prevProgress => {
          // If we're not moving and below 80%, nudge the progress forward
          if (prevProgress < FLUCTUATION_MAX) {
            return prevProgress + 0.1;
          }
          return prevProgress;
        });
      }, 2000); // Check every 2 seconds
      
      return () => clearTimeout(stagnationTimer);
    }
  }, [progress, responseReceived, batches]);

  const svgConfig = useMemo(() => {
    const radius = 75;
    const circumference = 2 * Math.PI * radius;
    const dashoffset = circumference - (progress / 100) * circumference;
    
    return {
      radius,
      circumference,
      dashoffset,
      style: {
        strokeDasharray: `${circumference} ${circumference}`,
        strokeDashoffset: dashoffset,
        transition: 'stroke-dashoffset 0.3s ease'
      }
    };
  }, [progress]);

  const renderProgressCircle = useCallback(() => {
    return (
      <svg 
        className="progress-ring" 
        width="160" 
        height="160" 
        viewBox="0 0 160 160"
        style={{ position: 'absolute' }}
      >
        {/* Progress circle */}
        <circle 
          cx="80" 
          cy="80" 
          r={svgConfig.radius} 
          fill="transparent"
          stroke="#3874C9"
          strokeWidth="9"
          strokeLinecap="round"
          transform="rotate(-90, 80, 80)"
          style={svgConfig.style}
        />
      </svg>
    );
  }, [svgConfig]);

  const renderCurrentBatchInfo = useCallback(() => {
    if (!batches || !batches[currentBatchIndex]) return null;
    
    return (
      <>
        <p className="auth-loader-para -mt-3">
          {t('batchCreation', { batchNumber: batches[currentBatchIndex].batchNumber })}
        </p>
        <p className="auth-loader-para -mt-2"> {t("pleaseHangOn")}</p>
      </>
    );
  }, [batches, currentBatchIndex]);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen container-registration">
      <div className="flex flex-col items-center">
        <div className="relative">
          <div className="loading-circle-wrapper-batch">
            {renderProgressCircle()}
            <div className="logo-wrapper">
              <div className="logo-circle">
                <img
                  src="/auth/loader-icon.svg"
                  alt="IFRIC Logo"
                  className="logo-registration"
                />
              </div>
              <div className="logo-arc" />
            </div>
          </div>  
          <div className="text-center mt-2">
            <span className="text-blue-600 font-medium">{Math.round(progress)}%</span>
          </div>
          
          <div className="mt-4 text-center">
            <h2 className="auth-loader-header -mt-3">{t("creatingBatches")}</h2>
            {renderCurrentBatchInfo()}
            {renderResults()}
          </div>
        </div>
      </div>
       {eventlogs &&
          <SettingsDialog
            visible={eventlogs}
            setVisible={setEventLogs}
            eventLogs={eventlogs}

          />
          }
    </div>
  );
};

export default LoaderCreation;
