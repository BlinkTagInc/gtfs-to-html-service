'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useCallback, useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import {
  defaultGTFSConfig,
  type GTFSConfig,
  GTFSConfigSchema,
} from '@/types/gtfs-config';

interface ConfigurationFormProps {
  onConfigChange: (config: GTFSConfig) => void;
  initialConfig?: Partial<GTFSConfig>;
}

export const ConfigurationForm = ({
  onConfigChange,
  initialConfig,
}: ConfigurationFormProps) => {
  const [activeSection, setActiveSection] = useState<string>('basic');

  const {
    register,
    control,
    formState: { errors },
    getValues,
    watch,
  } = useForm<GTFSConfig>({
    resolver: zodResolver(GTFSConfigSchema),
    defaultValues: {
      ...defaultGTFSConfig,
      ...initialConfig,
    },
  });

  const handleFormChange = useCallback(() => {
    const currentValues = getValues();
    try {
      const validatedConfig = GTFSConfigSchema.parse(currentValues);
      onConfigChange(validatedConfig);
    } catch (error) {
      // Form is invalid, don't update parent
      console.log('Form validation error:', error);
    }
  }, [getValues, onConfigChange]);

  // Watch for form changes and trigger handleFormChange
  useEffect(() => {
    const subscription = watch((_value, { type }) => {
      if (type === 'change') {
        handleFormChange();
      }
    });

    // Call once on mount to set initial values
    handleFormChange();

    return () => subscription.unsubscribe();
  }, [watch, handleFormChange]);

  const sections = [
    { id: 'basic', label: 'Basic Settings', icon: '⚙️' },
    { id: 'output', label: 'Output Options', icon: '📄' },
    { id: 'display', label: 'Display Options', icon: '👁️' },
    { id: 'map', label: 'Map Options', icon: '🗺️' },
    { id: 'datetime', label: 'Date & Time', icon: '🕐' },
    { id: 'symbols', label: 'Symbols & Text', icon: '🔤' },
    { id: 'advanced', label: 'Advanced Options', icon: '☑️' },
  ];

  const getSectionDescription = (sectionId: string): string => {
    const descriptions: Record<string, string> = {
      basic:
        'Configure core settings like dates, orientation, and timetable organization',
      output: 'Choose output format and beautification options',
      display: 'Control what information appears in your timetables',
      map: 'Configure route maps and coordinate precision',
      datetime: 'Customize date and time formatting and labels',
      symbols: 'Define the symbols and text used within the timetables',
      advanced: 'Advanced sorting algorithms and specialized options',
    };
    return descriptions[sectionId] || 'Configure your timetable settings';
  };

  const renderBasicSettings = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label
            htmlFor="startDate"
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            Start Date (Optional)
          </label>
          <div className="relative">
            <input
              id="startDate"
              key="startDate"
              type="text"
              {...register('startDate')}
              placeholder="YYYY-MM-DD"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#3230AD]"
              pattern="\d{4}-\d{2}-\d{2}"
            />
          </div>
          <div className="mt-1 text-xs text-gray-500">
            Leave empty to use all available service periods within the GTFS.
            Format: YYYY-MM-DD
          </div>
          {errors.startDate && (
            <div className="mt-1 text-sm text-red-600">
              {errors.startDate.message}
            </div>
          )}
        </div>

        <div>
          <label
            htmlFor="endDate"
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            End Date (Optional)
          </label>
          <div className="relative">
            <input
              id="endDate"
              key="endDate"
              type="text"
              {...register('endDate')}
              placeholder="YYYY-MM-DD"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#3230AD]"
              pattern="\d{4}-\d{2}-\d{2}"
            />
          </div>
          <div className="mt-1 text-xs text-gray-500">
            Leave empty to use all available service periods within the GTFS.
            Format: YYYY-MM-DD
          </div>
          {errors.endDate && (
            <div className="mt-1 text-sm text-red-600">
              {errors.endDate.message}
            </div>
          )}
        </div>
      </div>

      <div>
        <label
          htmlFor="defaultOrientation"
          className="block text-sm font-medium text-gray-700 mb-1"
        >
          Default Timetable Orientation
        </label>
        <select
          id="defaultOrientation"
          key="defaultOrientation"
          {...register('defaultOrientation')}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#3230AD]"
        >
          <option value="vertical">Vertical</option>
          <option value="horizontal">Horizontal</option>
          <option value="hourly">Hourly</option>
        </select>
      </div>

      <div>
        <label
          htmlFor="menuType"
          className="block text-sm font-medium text-gray-700 mb-1"
        >
          Menu Type
        </label>
        <select
          id="menuType"
          {...register('menuType')}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#3230AD]"
        >
          <option value="simple">Simple List</option>
          <option value="jump">Jump Menu</option>
          <option value="radio">Radio Buttons</option>
        </select>
      </div>

      <div className="flex items-center">
        <Controller
          name="groupTimetablesIntoPages"
          control={control}
          render={({ field: { onChange, value } }) => (
            <input
              id="groupTimetablesIntoPages"
              type="checkbox"
              checked={Boolean(value)}
              onChange={(e) => onChange(e.target.checked)}
              className="h-4 w-4 accent-[#3230AD] border-gray-300 rounded"
            />
          )}
        />
        <label
          htmlFor="groupTimetablesIntoPages"
          className="ml-2 block text-sm text-gray-700"
        >
          Group timetables for same route onto one page
        </label>
      </div>
    </div>
  );

  const renderOutputSettings = () => (
    <div className="space-y-6">
      <div>
        <label
          htmlFor="outputFormat"
          className="block text-sm font-medium text-gray-700 mb-1"
        >
          Output Format
        </label>
        <select
          id="outputFormat"
          {...register('outputFormat')}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#3230AD]"
        >
          <option value="html">HTML</option>
          <option value="pdf" disabled>
            PDF (use the command-line tool)
          </option>
          <option value="csv">CSV</option>
        </select>
        {errors.outputFormat && (
          <div className="mt-1 text-sm text-red-600">
            {errors.outputFormat.message}
          </div>
        )}
      </div>

      <div className="space-y-4">
        <div className="flex items-center">
          <Controller
            name="beautify"
            control={control}
            render={({ field: { onChange, value } }) => (
              <input
                id="beautify"
                type="checkbox"
                checked={Boolean(value)}
                onChange={(e) => onChange(e.target.checked)}
                className="h-4 w-4 accent-[#3230AD] border-gray-300 rounded"
              />
            )}
          />
          <label
            htmlFor="beautify"
            className="ml-2 block text-sm text-gray-700"
          >
            Beautify HTML output
          </label>
        </div>

        <div className="flex items-center">
          <Controller
            name="noHead"
            control={control}
            render={({ field: { onChange, value } }) => (
              <input
                id="noHead"
                type="checkbox"
                checked={Boolean(value)}
                onChange={(e) => onChange(e.target.checked)}
                className="h-4 w-4 accent-[#3230AD] border-gray-300 rounded"
              />
            )}
          />
          <label htmlFor="noHead" className="ml-2 block text-sm text-gray-700">
            Skip HTML header and footer
          </label>
        </div>
      </div>
    </div>
  );

  const renderDisplaySettings = () => (
    <div className="space-y-6">
      <div className="space-y-4">
        <div className="flex items-center">
          <Controller
            name="showRouteTitle"
            control={control}
            render={({ field: { onChange, value } }) => (
              <input
                id="showRouteTitle"
                type="checkbox"
                checked={Boolean(value)}
                onChange={(e) => onChange(e.target.checked)}
                className="h-4 w-4 accent-[#3230AD] border-gray-300 rounded"
              />
            )}
          />
          <label
            htmlFor="showRouteTitle"
            className="ml-2 block text-sm text-gray-700"
          >
            Show route title at top of timetable
          </label>
        </div>

        <div className="flex items-center">
          <Controller
            name="showCalendarExceptions"
            control={control}
            render={({ field: { onChange, value } }) => (
              <input
                id="showCalendarExceptions"
                type="checkbox"
                checked={Boolean(value)}
                onChange={(e) => onChange(e.target.checked)}
                className="h-4 w-4 accent-[#3230AD] border-gray-300 rounded"
              />
            )}
          />
          <label
            htmlFor="showCalendarExceptions"
            className="ml-2 block text-sm text-gray-700"
          >
            Show calendar exceptions below timetables
          </label>
        </div>

        <div className="flex items-center">
          <Controller
            name="showDuplicateTrips"
            control={control}
            render={({ field: { onChange, value } }) => (
              <input
                id="showDuplicateTrips"
                type="checkbox"
                checked={Boolean(value)}
                onChange={(e) => onChange(e.target.checked)}
                className="h-4 w-4 accent-[#3230AD] border-gray-300 rounded"
              />
            )}
          />
          <label
            htmlFor="showDuplicateTrips"
            className="ml-2 block text-sm text-gray-700"
          >
            Show duplicate trips with identical stops and times
          </label>
        </div>

        <div className="flex items-center">
          <Controller
            name="showOnlyTimepoint"
            control={control}
            render={({ field: { onChange, value } }) => (
              <input
                id="showOnlyTimepoint"
                type="checkbox"
                checked={Boolean(value)}
                onChange={(e) => onChange(e.target.checked)}
                className="h-4 w-4 accent-[#3230AD] border-gray-300 rounded"
              />
            )}
          />
          <label
            htmlFor="showOnlyTimepoint"
            className="ml-2 block text-sm text-gray-700"
          >
            Show only timepoint stops
          </label>
        </div>

        <div className="flex items-center">
          <Controller
            name="showStopCity"
            control={control}
            render={({ field: { onChange, value } }) => (
              <input
                id="showStopCity"
                type="checkbox"
                checked={Boolean(value)}
                onChange={(e) => onChange(e.target.checked)}
                className="h-4 w-4 accent-[#3230AD] border-gray-300 rounded"
              />
            )}
          />
          <label
            htmlFor="showStopCity"
            className="ml-2 block text-sm text-gray-700"
          >
            Show city for each stop
          </label>
        </div>

        <div className="flex items-center">
          <Controller
            name="showStopDescription"
            control={control}
            render={({ field: { onChange, value } }) => (
              <input
                id="showStopDescription"
                type="checkbox"
                checked={Boolean(value)}
                onChange={(e) => onChange(e.target.checked)}
                className="h-4 w-4 accent-[#3230AD] border-gray-300 rounded"
              />
            )}
          />
          <label
            htmlFor="showStopDescription"
            className="ml-2 block text-sm text-gray-700"
          >
            Show stop descriptions
          </label>
        </div>

        <div>
          <div className="flex items-center">
            <Controller
              name="showStoptimesForRequestStops"
              control={control}
              render={({ field: { onChange, value } }) => (
                <input
                  id="showStoptimesForRequestStops"
                  type="checkbox"
                  checked={Boolean(value)}
                  onChange={(e) => onChange(e.target.checked)}
                  className="h-4 w-4 accent-[#3230AD] border-gray-300 rounded"
                />
              )}
            />
            <label
              htmlFor="showStoptimesForRequestStops"
              className="ml-2 block text-sm text-gray-700"
            >
              Show times for request pickup/dropoff stops
            </label>
          </div>
          <div className="text-xs text-gray-500">
            If checked, hide the actual times for stops that require a request
            for pickup or dropoff and just show a symbol.
          </div>
        </div>

        <div className="flex items-center">
          <Controller
            name="linkStopUrls"
            control={control}
            render={({ field: { onChange, value } }) => (
              <input
                id="linkStopUrls"
                type="checkbox"
                checked={Boolean(value)}
                onChange={(e) => onChange(e.target.checked)}
                className="h-4 w-4 accent-[#3230AD] border-gray-300 rounded"
              />
            )}
          />
          <label
            htmlFor="linkStopUrls"
            className="ml-2 block text-sm text-gray-700"
          >
            Link stop names to stop URLs
          </label>
        </div>
      </div>

      <div>
        <label
          htmlFor="showArrivalOnDifference"
          className="block text-sm font-medium text-gray-700 mb-1"
        >
          Show Arrival Time Difference Threshold
        </label>
        <input
          id="showArrivalOnDifference"
          type="number"
          step="0.1"
          min="0"
          {...register('showArrivalOnDifference', { valueAsNumber: true })}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#3230AD]"
        />
        <div className="mt-1 text-xs text-gray-500">
          Show arrival column when difference ≥ this value (in minutes). Leave
          empty to disable.
        </div>
      </div>
    </div>
  );

  const renderDateTimeSettings = () => (
    <div className="space-y-6">
      <div>
        <label
          htmlFor="dateFormat"
          className="block text-sm font-medium text-gray-700 mb-1"
        >
          Date Format
        </label>
        <input
          id="dateFormat"
          key="dateFormat"
          type="text"
          {...register('dateFormat')}
          placeholder="MMM D, YYYY"
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#3230AD]"
        />
        <div className="mt-1 text-xs text-gray-500">
          Moment.js format string (e.g., "MMM D, YYYY" → "Mar 15, 2024")
        </div>
      </div>

      <div>
        <label
          htmlFor="timeFormat"
          className="block text-sm font-medium text-gray-700 mb-1"
        >
          Time Format
        </label>
        <input
          id="timeFormat"
          key="timeFormat"
          type="text"
          {...register('timeFormat')}
          placeholder="h:mma"
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#3230AD]"
        />
        <div className="mt-1 text-xs text-gray-500">
          Moment.js format string (e.g., "h:mma" → "8:36pm")
        </div>
      </div>

      <fieldset>
        <legend className="block text-sm font-medium text-gray-700 mb-1">
          Weekday Names
        </legend>
        <div className="grid grid-cols-3 sm:grid-cols-7 gap-2">
          {[
            'Monday',
            'Tuesday',
            'Wednesday',
            'Thursday',
            'Friday',
            'Saturday',
            'Sunday',
          ].map((day, index) => (
            <input
              key={day}
              aria-label={day}
              type="text"
              {...register(`daysStrings.${index}` as const)}
              className="px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-[#3230AD]"
            />
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="block text-sm font-medium text-gray-700 mb-1">
          Weekday Abbreviations
        </legend>
        <div className="grid grid-cols-3 sm:grid-cols-7 gap-2">
          {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(
            (day, index) => (
              <input
                key={day}
                aria-label={day}
                type="text"
                {...register(`daysShortStrings.${index}` as const)}
                className="px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-[#3230AD]"
              />
            ),
          )}
        </div>
      </fieldset>
    </div>
  );

  const renderSymbolsSettings = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
        <div>
          <label
            htmlFor="noServiceSymbol"
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            No Service Symbol
          </label>
          <input
            id="noServiceSymbol"
            type="text"
            {...register('noServiceSymbol')}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#3230AD]"
          />
        </div>
        <div>
          <label
            htmlFor="noServiceText"
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            No Service Text
          </label>
          <input
            id="noServiceText"
            type="text"
            {...register('noServiceText')}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#3230AD]"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
        <div>
          <label
            htmlFor="noPickupSymbol"
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            No Pickup Symbol
          </label>
          <input
            id="noPickupSymbol"
            type="text"
            {...register('noPickupSymbol')}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#3230AD]"
          />
        </div>
        <div>
          <label
            htmlFor="noPickupText"
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            No Pickup Text
          </label>
          <input
            id="noPickupText"
            type="text"
            {...register('noPickupText')}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#3230AD]"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
        <div>
          <label
            htmlFor="noDropoffSymbol"
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            No Dropoff Symbol
          </label>
          <input
            id="noDropoffSymbol"
            type="text"
            {...register('noDropoffSymbol')}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#3230AD]"
          />
        </div>
        <div>
          <label
            htmlFor="noDropoffText"
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            No Dropoff Text
          </label>
          <input
            id="noDropoffText"
            type="text"
            {...register('noDropoffText')}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#3230AD]"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
        <div>
          <label
            htmlFor="requestPickupSymbol"
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            Request Pickup Symbol
          </label>
          <input
            id="requestPickupSymbol"
            type="text"
            {...register('requestPickupSymbol')}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#3230AD]"
          />
        </div>
        <div>
          <label
            htmlFor="requestPickupText"
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            Request Pickup Text
          </label>
          <input
            id="requestPickupText"
            type="text"
            {...register('requestPickupText')}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#3230AD]"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
        <div>
          <label
            htmlFor="requestDropoffSymbol"
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            Request Dropoff Symbol
          </label>
          <input
            id="requestDropoffSymbol"
            type="text"
            {...register('requestDropoffSymbol')}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#3230AD]"
          />
        </div>
        <div>
          <label
            htmlFor="requestDropoffText"
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            Request Dropoff Text
          </label>
          <input
            id="requestDropoffText"
            type="text"
            {...register('requestDropoffText')}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#3230AD]"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
        <div>
          <label
            htmlFor="interpolatedStopSymbol"
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            Interpolated Stop Symbol
          </label>
          <input
            id="interpolatedStopSymbol"
            type="text"
            {...register('interpolatedStopSymbol')}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#3230AD]"
          />
        </div>
        <div>
          <label
            htmlFor="interpolatedStopText"
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            Interpolated Stop Text
          </label>
          <input
            id="interpolatedStopText"
            type="text"
            {...register('interpolatedStopText')}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#3230AD]"
          />
        </div>
      </div>

      <div className="space-y-4">
        <div>
          <label
            htmlFor="serviceProvidedOnText"
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            Service Provided Text
          </label>
          <input
            id="serviceProvidedOnText"
            type="text"
            {...register('serviceProvidedOnText')}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#3230AD]"
          />
        </div>

        <div>
          <label
            htmlFor="serviceNotProvidedOnText"
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            Service Not Provided Text
          </label>
          <input
            id="serviceNotProvidedOnText"
            type="text"
            {...register('serviceNotProvidedOnText')}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#3230AD]"
          />
        </div>

        <div>
          <label
            htmlFor="noRegularServiceDaysText"
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            No Regular Service Days Text
          </label>
          <input
            id="noRegularServiceDaysText"
            type="text"
            {...register('noRegularServiceDaysText')}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#3230AD]"
          />
        </div>

        <div>
          <label
            htmlFor="effectiveDate"
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            Effective Date (Optional)
          </label>
          <input
            id="effectiveDate"
            type="text"
            {...register('effectiveDate')}
            placeholder="e.g., March 15, 2024"
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#3230AD]"
          />
          <div className="mt-1 text-xs text-gray-500">
            Date to print at the top of timetables, leave blank to omit
          </div>
          {errors.effectiveDate && (
            <div className="mt-1 text-sm text-red-600">
              {errors.effectiveDate.message}
            </div>
          )}
        </div>
      </div>
    </div>
  );

  const renderMapSettings = () => (
    <div className="space-y-6">
      <div className="flex items-center">
        <Controller
          name="showMap"
          control={control}
          render={({ field: { onChange, value } }) => (
            <input
              id="showMap"
              type="checkbox"
              checked={Boolean(value)}
              onChange={(e) => onChange(e.target.checked)}
              className="h-4 w-4 accent-[#3230AD] border-gray-300 rounded"
            />
          )}
        />
        <label htmlFor="showMap" className="ml-2 block text-sm text-gray-700">
          Show route map on timetable
        </label>
      </div>

      <div>
        <label
          htmlFor="mapStyleUrl"
          className="block text-sm font-medium text-gray-700 mb-1"
        >
          Map Style URL
        </label>
        <input
          id="mapStyleUrl"
          key="mapStyleUrl"
          type="url"
          {...register('mapStyleUrl')}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#3230AD]"
        />
        <div className="mt-1 text-xs text-gray-500">
          MapLibre style URL for route maps
        </div>
        {errors.mapStyleUrl && (
          <div className="mt-1 text-sm text-red-600">
            {errors.mapStyleUrl.message}
          </div>
        )}
      </div>

      <div>
        <label
          htmlFor="coordinatePrecision"
          className="block text-sm font-medium text-gray-700 mb-1"
        >
          Coordinate Precision
        </label>
        <input
          id="coordinatePrecision"
          type="number"
          min="0"
          max="10"
          {...register('coordinatePrecision', { valueAsNumber: true })}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#3230AD]"
        />
        <div className="mt-1 text-xs text-gray-500">
          Number of decimal places for GeoJSON coordinates (0-10)
        </div>
      </div>
    </div>
  );

  const renderAdvancedSettings = () => (
    <div className="space-y-6">
      <div>
        <label
          htmlFor="sortingAlgorithm"
          className="block text-sm font-medium text-gray-700 mb-1"
        >
          Trip Sorting Algorithm
        </label>
        <select
          id="sortingAlgorithm"
          {...register('sortingAlgorithm')}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#3230AD]"
        >
          <option value="common">Common Stop</option>
          <option value="beginning">Beginning Stop</option>
          <option value="end">End Stop</option>
          <option value="first">First Stop of Longest Trip</option>
          <option value="last">Last Stop of Longest Trip</option>
        </select>
        <div className="mt-1 text-xs text-gray-500">
          Algorithm used to determine trip order in timetables
        </div>
      </div>

      <div className="space-y-4">
        <div className="flex items-center">
          <Controller
            name="allowEmptyTimetables"
            control={control}
            render={({ field: { onChange, value } }) => (
              <input
                id="allowEmptyTimetables"
                type="checkbox"
                checked={Boolean(value)}
                onChange={(e) => onChange(e.target.checked)}
                className="h-4 w-4 accent-[#3230AD] border-gray-300 rounded"
              />
            )}
          />
          <label
            htmlFor="allowEmptyTimetables"
            className="ml-2 block text-sm text-gray-700"
          >
            Generate timetables with no trips
          </label>
        </div>

        <div className="flex items-center">
          <Controller
            name="useParentStation"
            control={control}
            render={({ field: { onChange, value } }) => (
              <input
                id="useParentStation"
                type="checkbox"
                checked={Boolean(value)}
                onChange={(e) => onChange(e.target.checked)}
                className="h-4 w-4 accent-[#3230AD] border-gray-300 rounded"
              />
            )}
          />
          <label
            htmlFor="useParentStation"
            className="ml-2 block text-sm text-gray-700"
          >
            Use parent station instead of platform stop_id
          </label>
        </div>
      </div>
    </div>
  );

  const renderSection = () => {
    switch (activeSection) {
      case 'basic':
        return renderBasicSettings();
      case 'output':
        return renderOutputSettings();
      case 'display':
        return renderDisplaySettings();
      case 'datetime':
        return renderDateTimeSettings();
      case 'symbols':
        return renderSymbolsSettings();
      case 'map':
        return renderMapSettings();
      case 'advanced':
        return renderAdvancedSettings();
      default:
        return renderBasicSettings();
    }
  };

  return (
    <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
      {/* Mobile Navigation - Horizontal Tabs */}
      <div className="md:hidden">
        <div className="bg-gray-50 border-b border-gray-200 p-2">
          <div className="flex overflow-x-auto space-x-1 pb-2 scrollbar-hide">
            {sections.map((section) => (
              <button
                key={section.id}
                type="button"
                onClick={() => setActiveSection(section.id)}
                className={`flex-shrink-0 px-3 py-2 rounded-lg text-xs font-medium transition-colors duration-200 whitespace-nowrap ${
                  activeSection === section.id
                    ? 'bg-[#3230AD] text-white shadow-sm'
                    : 'text-gray-700 bg-white hover:bg-gray-100 border border-gray-200'
                }`}
              >
                <span className="mr-1">{section.icon}</span>
                {section.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="md:flex md:min-h-[420px]">
        {/* Desktop Sidebar Navigation */}
        <div className="hidden w-48 bg-gray-50 border-r border-gray-200 md:flex md:flex-col">
          <nav className="flex-1 p-2 space-y-1 overflow-y-auto">
            {sections.map((section) => (
              <button
                key={section.id}
                type="button"
                onClick={() => setActiveSection(section.id)}
                className={`w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium transition-colors duration-200 ${
                  activeSection === section.id
                    ? 'bg-[#3230AD] text-white shadow-sm'
                    : 'text-gray-700 hover:bg-white hover:text-gray-900 border border-transparent hover:border-gray-200'
                }`}
              >
                <div className="flex items-center">
                  <span className="text-base mr-2.5">{section.icon}</span>
                  <div className="flex-1">{section.label}</div>
                </div>
              </button>
            ))}
          </nav>
        </div>

        <div className="flex-1 relative">
          <div className="md:sticky top-0 z-10 bg-white border-b border-gray-200 px-4 py-3 md:px-5 md:py-4">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-lg font-bold text-gray-900">
                  {sections.find((s) => s.id === activeSection)?.label}
                </h4>
                <div className="text-sm text-gray-600 mt-1 md:mt-0.5">
                  {getSectionDescription(activeSection)}
                </div>
              </div>
            </div>
          </div>

          <div className="p-4 md:p-5 md:max-h-[calc(100vh-200px)] md:overflow-y-auto">
            <form key={activeSection}>
              <div className="max-w-4xl">{renderSection()}</div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};
