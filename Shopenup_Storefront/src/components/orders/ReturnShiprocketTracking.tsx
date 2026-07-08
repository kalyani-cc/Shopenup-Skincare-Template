"use client";

import React, { useEffect, useState, useRef } from 'react'
import { sdk } from '@lib/config'
import { getCompleteHeaders } from '@lib/shopenup/cookies'

/* ---------------- Types ---------------- */

interface TrackingScan {
  date: string
  activity: string
  location: string
  status?: string
  'sr-status'?: string
  'sr-status-label'?: string
}

interface ShiprocketTrackingData {
  awb_code: string
  courier_name: string
  current_status: string | number
  last_status_at: string
  tracking_url: string
  scans: TrackingScan[]
  shipped_at?: string
  delivered_at?: string
  pickup_scheduled_date?: string
  etd?: string
  source?: string
}

interface ShiprocketReturnTrackingProps {
  returnId: string
  initialTrackingData?: ShiprocketTrackingData | null
  onTrackingDataChange?: (data: ShiprocketTrackingData | null) => void
}

/* ---------------- Icons ---------------- */

const TruckIcon = ({ className = 'w-5 h-5' }) => (
  <svg className={className} fill="currentColor" viewBox="0 0 20 20">
    <path d="M8 16.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0zM15 16.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0z" />
    <path d="M3 4a1 1 0 00-1 1v10a1 1 0 001 1h1.05a2.5 2.5 0 014.9 0H10a1 1 0 001-1V5a1 1 0 00-1-1H3zM14 7a1 1 0 00-1 1v6.05A2.5 2.5 0 0115.95 16H17a1 1 0 001-1v-5a1 1 0 00-.293-.707L16 7.586A1 1 0 0015.414 7H14z" />
  </svg>
)

const CheckCircleIcon = ({ className = 'w-5 h-5' }) => (
  <svg className={className} fill="currentColor" viewBox="0 0 20 20">
    <path
      fillRule="evenodd"
      d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
      clipRule="evenodd"
    />
  </svg>
)

const MapPinIcon = ({ className = 'w-5 h-5' }) => (
  <svg className={className} fill="currentColor" viewBox="0 0 20 20">
    <path
      fillRule="evenodd"
      d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z"
      clipRule="evenodd"
    />
  </svg>
)

const ClockIcon = ({ className = 'w-5 h-5' }) => (
  <svg className={className} fill="currentColor" viewBox="0 0 20 20">
    <path
      fillRule="evenodd"
      d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z"
      clipRule="evenodd"
    />
  </svg>
)

/* ---------------- Component ---------------- */

export default function ShiprocketReturnTracking({
  returnId,
  initialTrackingData,
  onTrackingDataChange,
}: ShiprocketReturnTrackingProps) {
  const [trackingData, setTrackingData] =
    useState<ShiprocketTrackingData | null>(initialTrackingData || null)
  const [isLoading, setIsLoading] = useState(!initialTrackingData)
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null)
  const [isExpanded, setIsExpanded] = useState(false)

  const hasInitialDataRef = useRef(!!initialTrackingData)
  const parentManagesDataRef = useRef(!!onTrackingDataChange)

  /* ---------------- API Call ---------------- */

  const fetchTrackingData = async (isRefresh = false) => {
    try {
      isRefresh ? setIsRefreshing(true) : setIsLoading(true)

      const response = await sdk.client.fetch<{
        success: boolean
        awb_code?: string
        tracking_url?: string
        return_order_id?: string
        current_status?: string | number
        scans?: TrackingScan[]
      }>(`/store/return/${returnId}/shiprocket/tracking`, {
        headers: await getCompleteHeaders(),
        cache: 'no-store',
      })

      if (response.success) {
        // Map response to ShiprocketTrackingData format
        // Handle null values from API (when tracking is not available)
        const mappedData: ShiprocketTrackingData = {
          awb_code: response.awb_code || '',
          courier_name: '', // Not available in store API
          current_status: response.current_status ?? 'Unknown',
          last_status_at: response.scans?.[0]?.date || new Date().toISOString(),
          tracking_url: response.tracking_url || '',
          scans: response.scans || [],
        }
        setTrackingData(mappedData)
        setLastUpdated(new Date())
        onTrackingDataChange?.(mappedData)
      } else {
        // If success is false, set empty data to show placeholder
        setTrackingData(null)
      }
    } catch (err) {
      console.error('Return tracking fetch failed', err)
    } finally {
      setIsLoading(false)
      setIsRefreshing(false)
    }
  }

  /* ---------------- Effects ---------------- */

  useEffect(() => {
    if (initialTrackingData) {
      hasInitialDataRef.current = true
      setTrackingData(initialTrackingData)
      setIsLoading(false)
      setLastUpdated(new Date())
    }
  }, [initialTrackingData])

  useEffect(() => {
    if (!returnId) return
    if (parentManagesDataRef.current) return
    if (!initialTrackingData && !hasInitialDataRef.current) {
      fetchTrackingData()
    }
  }, [returnId, initialTrackingData])

  const handleRefresh = () => {
    fetchTrackingData(true)
  }

  /* ---------------- Helpers ---------------- */

  const formatDateTime = (dateString: string) => {
    const date = new Date(dateString)
    return {
      date: date.toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      }),
      time: date.toLocaleTimeString('en-IN', {
        hour: '2-digit',
        minute: '2-digit',
      }),
    }
  }

  // Status code to label mapping
  const getStatusLabel = (status: string | number | undefined | null, latestScan?: TrackingScan): string => {
    // First try to use sr-status-label from latest scan
    if (latestScan?.['sr-status-label']) {
      return latestScan['sr-status-label']
    }
    
    // If status is a number, convert to label
    if (typeof status === 'number') {
      const statusMap: Record<number, string> = {
        3: 'Pickup Scheduled',
        6: 'Shipped',
        7: 'Delivered',
        8: 'Cancelled',
        9: 'RTO Initiated',
        10: 'RTO Delivered',
        12: 'Lost',
        13: 'Pickup Error',
        15: 'Pickup Rescheduled',
        17: 'Out For Delivery',
        18: 'In Transit',
        19: 'Out For Pickup',
        20: 'Pickup Exception',
        21: 'Undelivered',
        22: 'Delayed',
        42: 'Picked Up',
        47: 'QC Failed',
        48: 'Reached Warehouse',
      }
      return statusMap[status] || 'Unknown Status'
    }
    
    // If status is a string, return as is
    if (typeof status === 'string') {
      return status
    }
    
    return 'Unknown'
  }

  const getStatusColor = (status: string | number | undefined | null, latestScan?: TrackingScan) => {
    const statusLabel = getStatusLabel(status, latestScan)
    const lowerStatus = statusLabel.toLowerCase()
    if (lowerStatus.includes('delivered')) return 'text-green-600'
    if (lowerStatus.includes('shipped') || lowerStatus.includes('transit')) return 'text-blue-600'
    if (lowerStatus.includes('picked')) return 'text-purple-600'
    return 'text-gray-600'
  }

  const getStatusIcon = (activity: string | undefined | null) => {
    if (!activity || typeof activity !== 'string') {
      return <div className="w-3 h-3 rounded-full bg-gray-400"></div>
    }
    const lowerActivity = activity.toLowerCase()
    if (lowerActivity.includes('delivered')) {
      return <CheckCircleIcon className="w-5 h-5 text-green-600" />
    }
    if (lowerActivity.includes('shipped') || lowerActivity.includes('transit') || lowerActivity.includes('pickup')) {
      return <TruckIcon className="w-5 h-5 text-blue-600" />
    }
    return <div className="w-3 h-3 rounded-full bg-gray-400"></div>
  }

  if (isLoading) {
    return (
      <div className="bg-white rounded-lg shadow-md mb-6 border border-gray-100">
        <div className="p-6">
          <div className="animate-pulse">
            <div className="h-6 bg-gray-200 rounded w-1/3 mb-4"></div>
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="flex items-start">
                  <div className="w-4 h-4 bg-gray-200 rounded-full mr-4"></div>
                  <div className="flex-1">
                    <div className="h-4 bg-gray-200 rounded w-1/2 mb-2"></div>
                    <div className="h-3 bg-gray-200 rounded w-1/3"></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    )
  }

  // Check if tracking data is unavailable (no awb_code and no scans)
  const hasNoTrackingData = !trackingData || (!trackingData.awb_code && (!trackingData.scans || trackingData.scans.length === 0))

  if (hasNoTrackingData) {
    return (
      <div className="bg-white rounded-lg shadow-md mb-6 overflow-hidden border border-gray-100">
        {/* Header */}
        <div className="p-5 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-gray-100">
              <TruckIcon className="w-5 h-5 text-gray-400" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900">Return Tracking</h3>
          </div>
        </div>

        {/* Placeholder Content */}
        <div className="p-8">
          <div className="flex flex-col items-center justify-center text-center">
            <div className="p-4 bg-gray-100 rounded-full mb-4">
              <TruckIcon className="w-8 h-8 text-gray-400" />
            </div>
            <p className="text-sm text-gray-500 mb-2">Tracking information not available</p>
            <p className="text-xs text-gray-400">
              Tracking details will appear here once the return shipment is processed
            </p>
          </div>
        </div>
      </div>
    )
  }

  const latestScan = trackingData.scans?.[0]
  const { date: latestDate, time: latestTime } = latestScan
    ? formatDateTime(latestScan.date)
    : { date: '', time: '' }

  return (
    <div className="bg-white rounded-lg shadow-md mb-6 overflow-hidden transition-all duration-300 ease-in-out border border-gray-100">
      {/* Common Header - Always Visible */}
      <div className="p-5 border-b border-gray-100">
        <div className="flex items-center justify-between gap-4">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-3 mb-4">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-lg bg-black">
                  <div className="text-white">
                    <TruckIcon className="w-5 h-5" />
                  </div>
                </div>
                <h3 className="text-lg font-semibold text-gray-900">Return Tracking</h3>
              </div>
            </div>
            
            <div className="flex items-center space-x-4 text-sm text-gray-600">
              {trackingData.courier_name && (
                <div className="flex items-center">
                  <TruckIcon className="w-4 h-4 mr-2" />
                  <span>{trackingData.courier_name}</span>
                </div>
              )}
              {trackingData.awb_code && (
                <div className="flex items-center">
                  <span className="font-medium">AWB:</span>
                  <span className="ml-1">{trackingData.awb_code}</span>
                </div>
              )}
              {lastUpdated && (
                <div className="flex items-center text-xs text-gray-500">
                  <ClockIcon className="w-3 h-3 mr-1" />
                  <span>Updated {formatDateTime(lastUpdated.toISOString()).time}</span>
                </div>
              )}
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            {isRefreshing && (
              <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                <svg className="animate-spin h-3 w-3 mr-1.5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Updating...
              </span>
            )}
            {!isExpanded && (
              <button
                onClick={() => setIsExpanded(true)}
                className="flex-shrink-0 px-5 py-3 rounded-lg text-white font-medium hover:opacity-90 transition-all flex items-center gap-2 shadow-sm hover:shadow-md bg-black"
              >
                <TruckIcon className="w-4 h-4" />
                <span className="whitespace-nowrap">Tracking Details</span>
                <svg className="w-4 h-4 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>
            )}
            {isExpanded && (
              <>
                <button
                  onClick={() => setIsExpanded(false)}
                  className="inline-flex items-center px-3 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 transition-opacity"
                  title="Collapse tracking"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
                  </svg>
                </button>
                <button
                  onClick={handleRefresh}
                  disabled={isRefreshing}
                  className="inline-flex items-center px-3 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
                  title="Refresh tracking data"
                >
                  <svg 
                    className={`h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`} 
                    xmlns="http://www.w3.org/2000/svg" 
                    fill="none" 
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                  </svg>
                  <span className="ml-1 hidden sm:inline">Refresh</span>
                </button>
                {trackingData.tracking_url && (
                  <a
                    href={trackingData.tracking_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white hover:opacity-90 transition-opacity bg-black"
                  >
                    🔵 Live Detail
                  </a>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {/* Collapsed View - Summary */}
      <div 
        className={`overflow-hidden transition-all duration-200 ease-out ${
          isExpanded ? 'max-h-0 opacity-0' : 'max-h-96 opacity-100'
        }`}
      >
        <div className="p-5">
          <div className="space-y-2">
            <div className="flex items-center gap-3">
              <span className="text-sm text-gray-500">Status:</span>
              <span className={`text-sm font-semibold ${getStatusColor(trackingData.current_status, latestScan)}`}>
                {getStatusLabel(trackingData.current_status, latestScan)}
              </span>
            </div>
            {latestScan && (
              <div className="flex items-center gap-3 text-sm text-gray-600">
                <div className="flex items-center gap-1.5">
                  <ClockIcon className="w-4 h-4 text-gray-400" />
                  <span>{latestDate} at {latestTime}</span>
                </div>
                {latestScan.location && latestScan.location !== 'Unknown' && (
                  <div className="flex items-center gap-1.5">
                    <MapPinIcon className="w-4 h-4 text-gray-400" />
                    <span className="text-gray-500 truncate max-w-xs">{latestScan.location}</span>
                  </div>
                )}
              </div>
            )}
            {trackingData.etd && !trackingData.delivered_at && (
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <ClockIcon className="w-4 h-4 text-gray-400" />
                <span className="text-gray-500">Est. Delivery:</span>
                <span className="font-medium">{formatDateTime(trackingData.etd).date} at {formatDateTime(trackingData.etd).time}</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Expanded View - Full Tracking Details */}
      <div 
        className={`overflow-hidden transition-all duration-200 ease-out ${
          isExpanded ? 'max-h-[2000px] opacity-100' : 'max-h-0 opacity-0'
        }`}
      >
        <div className="p-6">
          {/* Timeline */}
          {trackingData.scans && trackingData.scans.length > 0 ? (
            <div>
              <h3 className="text-sm font-semibold text-gray-700 mb-4">Tracking Timeline</h3>
              <div 
                className="timeline-scrollbar space-y-6 overflow-y-auto pr-2"
                style={{
                  maxHeight: '420px',
                  scrollbarWidth: 'thin',
                  scrollbarColor: '#000000 #f1f1f1',
                }}
              >
                {trackingData.scans.map((scan, index) => {
                  const { date, time } = formatDateTime(scan.date)
                  const isLatest = index === 0
                  
                  return (
                    <div key={index} className="flex items-start">
                      {/* Timeline Line & Icon */}
                      <div className="flex flex-col items-center mr-4">
                        <div className={`flex items-center justify-center w-10 h-10 rounded-full transition-all ${
                          isLatest ? 'bg-white border-2 border-black shadow-md scale-110' : 'bg-gray-100'
                        }`}>
                          {getStatusIcon(scan.activity)}
                        </div>
                        {index < trackingData.scans.length - 1 && (
                          <div className={`w-0.5 h-20 mt-2 ${
                            isLatest ? 'bg-black' : 'bg-gray-200'
                          }`} />
                        )}
                      </div>

                      {/* Timeline Content */}
                      <div className="flex-1 pb-6">
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex-1">
                            <h4 className={`text-base font-semibold mb-2 ${
                              isLatest ? 'text-gray-900' : 'text-gray-700'
                            }`}>
                              {scan.activity}
                            </h4>
                            <div className="flex items-center text-sm text-gray-600 space-x-4 flex-wrap gap-2">
                              <div className="flex items-center">
                                <ClockIcon className="w-4 h-4 mr-1" />
                                <span>{date} at {time}</span>
                              </div>
                              {scan.location && scan.location !== 'Unknown' && (
                                <div className="flex items-center">
                                  <MapPinIcon className="w-4 h-4 mr-1" />
                                  <span>{scan.location}</span>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500">
              <TruckIcon className="w-12 h-12 mx-auto mb-2 text-gray-400" />
              <p>No tracking updates available yet</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
