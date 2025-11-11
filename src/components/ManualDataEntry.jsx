import React, { useState, useEffect } from 'react';
import { Dialog } from 'primereact/dialog';
import { Button } from 'primereact/button';
import { InputText } from 'primereact/inputtext';
import { InputNumber } from 'primereact/inputnumber';
import { Dropdown } from 'primereact/dropdown';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Message } from 'primereact/message';
import { Divider } from 'primereact/divider';
import { Card } from 'primereact/card';
import { Badge } from 'primereact/badge';
import { Chip } from 'primereact/chip';
import { v4 as uuidv4 } from 'uuid';
import {
  validateSegmentDimensions,
  validateAllSegments,
  getValidationSummary,
  getSuggestedSizes,
  SEVERITY
} from '../utils/wellboreValidation';

const GEOMETRY_TYPES = [
  { label: 'Inner Geometry', value: 'InnerGeometry' },
  { label: 'Outer Geometry', value: 'OuterGeometry' }
];

const INNER_COMPONENT_TYPES = [
  { label: 'Drill Pipe', value: 'Drill Pipe' },
  { label: 'Casing', value: 'Casing' },
  { label: 'Liner', value: 'Liner' }
];

const OUTER_COMPONENT_TYPES = [
  { label: 'Casing', value: 'Casing' },
  { label: 'Casing/Liner', value: 'Casing/Liner' },
  { label: 'Open Hole', value: 'Open Hole' }
];

export default function ManualDataEntry({ visible, onHide, onDataSubmit }) {
  // Job metadata
  const [jobCode, setJobCode] = useState('');
  const [jobName, setJobName] = useState('');
  const [wellNumber, setWellNumber] = useState('');
  const [defaultShoeTrackLength, setDefaultShoeTrackLength] = useState(null);
  const [defaultShoeTrackVolume, setDefaultShoeTrackVolume] = useState(null);
  const [defaultRatholeLength, setDefaultRatholeLength] = useState(null);

  // Segment form state
  const [geometryType, setGeometryType] = useState('InnerGeometry');
  const [componentType, setComponentType] = useState('Drill Pipe');
  const [topMD, setTopMD] = useState(0);
  const [bottomMD, setBottomMD] = useState(0);
  const [length, setLength] = useState(0);
  const [innerDiameter, setInnerDiameter] = useState(0);
  const [outerDiameter, setOuterDiameter] = useState(0);
  const [shoeTrackLength, setShoeTrackLength] = useState(null);
  const [shoeTrackVolume, setShoeTrackVolume] = useState(null);
  const [annularExcess, setAnnularExcess] = useState(null);
  const [ratholeLength, setRatholeLength] = useState(null);

  // Segments list and editing
  const [segments, setSegments] = useState([]);
  const [editingSegment, setEditingSegment] = useState(null);
  const [errors, setErrors] = useState({});
  const [globalError, setGlobalError] = useState('');

  // Validation state
  const [segmentValidation, setSegmentValidation] = useState([]);
  const [allSegmentsValidation, setAllSegmentsValidation] = useState([]);
  const [validationSummary, setValidationSummary] = useState(null);

  // Auto-calculate length when depths change
  useEffect(() => {
    if (bottomMD > topMD) {
      setLength(bottomMD - topMD);
    }
  }, [topMD, bottomMD]);

  // Reset component type when geometry type changes
  useEffect(() => {
    if (geometryType === 'InnerGeometry') {
      setComponentType('Drill Pipe');
      setAnnularExcess(null);
      setRatholeLength(defaultRatholeLength);
    } else {
      setComponentType('Casing');
      setOuterDiameter(0);
      setShoeTrackLength(defaultShoeTrackLength);
      setShoeTrackVolume(defaultShoeTrackVolume);
    }
  }, [geometryType, defaultShoeTrackLength, defaultShoeTrackVolume, defaultRatholeLength]);

  // Real-time validation of current segment form
  useEffect(() => {
    const currentSegment = {
      GeometryType: geometryType,
      ComponentType: componentType,
      TopMeasuredDepth: topMD,
      BottomMeasuredDepth: bottomMD,
      Length: length,
      InnerDiameter: innerDiameter,
      OuterDiameter: outerDiameter,
      ShoeTrackLength: shoeTrackLength,
      ShoeTrackVolume: shoeTrackVolume,
      AnnularExcess: annularExcess,
      RatholeLength: ratholeLength
    };

    const issues = validateSegmentDimensions(currentSegment);
    setSegmentValidation(issues);
  }, [geometryType, componentType, topMD, bottomMD, length, innerDiameter, outerDiameter,
      shoeTrackLength, shoeTrackVolume, annularExcess, ratholeLength]);

  // Validate all segments when segments array changes
  useEffect(() => {
    if (segments.length > 0) {
      const crossSegmentIssues = validateAllSegments(segments);
      setAllSegmentsValidation(crossSegmentIssues);

      // Calculate summary
      const allIssues = [...crossSegmentIssues];
      segments.forEach(seg => {
        const segIssues = validateSegmentDimensions(seg);
        allIssues.push(...segIssues);
      });

      setValidationSummary(getValidationSummary(allIssues));
    } else {
      setAllSegmentsValidation([]);
      setValidationSummary(null);
    }
  }, [segments]);

  const validateSegmentForm = () => {
    const newErrors = {};

    // Critical validation: shoe track length cannot exceed segment length
    if (geometryType === 'InnerGeometry' && componentType === 'Casing') {
      if (shoeTrackLength && length && shoeTrackLength > length) {
        newErrors.shoeTrackLength = `Shoe track length (${shoeTrackLength} ft) cannot exceed segment length (${length} ft) - this would cause negative volume`;
      }
    }

    // Critical validation: rathole length cannot exceed segment length
    if (geometryType === 'OuterGeometry' && componentType === 'Open Hole') {
      if (ratholeLength && length && ratholeLength > length) {
        newErrors.ratholeLength = `Rathole length (${ratholeLength} ft) cannot exceed segment length (${length} ft) - this would cause negative volume`;
      }
    }

    // Check for other validation errors
    const errorIssues = segmentValidation.filter(issue => issue.severity === SEVERITY.ERROR);

    if (errorIssues.length > 0) {
      errorIssues.forEach(issue => {
        if (issue.field) {
          newErrors[issue.field] = issue.message;
        }
      });
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return false;
    }

    setErrors({});
    return true;
  };

  const validateJobMetadata = () => {
    if (!jobCode.trim()) return 'Job Code is required';
    if (!jobName.trim()) return 'Job Name is required';
    if (!wellNumber.trim()) return 'Well Number is required';
    return null;
  };

  const resetSegmentForm = () => {
    setGeometryType('InnerGeometry');
    setComponentType('Drill Pipe');
    setTopMD(0);
    setBottomMD(0);
    setLength(0);
    setInnerDiameter(0);
    setOuterDiameter(0);
    setShoeTrackLength(defaultShoeTrackLength);
    setShoeTrackVolume(defaultShoeTrackVolume);
    setAnnularExcess(null);
    setRatholeLength(defaultRatholeLength);
    setEditingSegment(null);
    setErrors({});
  };

  const handleAddOrUpdateSegment = () => {
    if (!validateSegmentForm()) return;

    // When editing, preserve the original IDs; when adding, generate new ones
    const jobId = editingSegment !== null ? segments[editingSegment].Id : uuidv4();
    const geometryId = editingSegment !== null ? segments[editingSegment].GeometryId : uuidv4();

    const segment = {
      Id: jobId,
      JobCode: jobCode,
      JobName: jobName,
      WellNumber: wellNumber,
      GeometryId: geometryId,
      GeometryType: geometryType,
      ComponentType: componentType,
      TopMeasuredDepth: topMD,
      TopMeasuredDepthUnit: 'ft',
      BottomMeasuredDepth: bottomMD,
      BottomMeasuredDepthUnit: 'ft',
      Length: length,
      LengthUnit: 'ft',
      InnerDiameter: innerDiameter,
      InnerDiameterUnit: 'in',
      OuterDiameter: geometryType === 'InnerGeometry' ? outerDiameter : null,
      OuterDiameterUnit: geometryType === 'InnerGeometry' ? 'in' : null,
      ShoeTrackLength: geometryType === 'InnerGeometry' && componentType === 'Casing' ? shoeTrackLength : null,
      ShoeTrackVolume: geometryType === 'InnerGeometry' && componentType === 'Casing' ? shoeTrackVolume : null,
      RatholeLength: geometryType === 'OuterGeometry' && componentType === 'Open Hole' ? ratholeLength : null,
      AnnularExcess: geometryType === 'OuterGeometry' && componentType === 'Open Hole' ? annularExcess : null,
      AnnularExcessUnit: geometryType === 'OuterGeometry' && componentType === 'Open Hole' ? '%' : null,
      Grade: null,
      Weight: null,
      WeightUnit: null,
      AverageJointLength: null,
      AverageJointLengthUnit: null,
      CouplingLength: null,
      CouplingLengthUnit: null,
      CouplingOuterDiameter: null,
      CouplingOuterDiameterUnit: null,
      PoissonsRatio: null,
      PoissonsRatioUnit: null,
      YoungsModulus: null,
      YoungsModulusUnit: null,
      ContactFrictionFactor: 0.25,
      ContactFrictionFactorUnit: null,
      SpecificHeat: null,
      SpecificHeatUnit: null,
      ThermalConductivity: null,
      ThermalConductivityUnit: null,
      ThermalExpansion: null,
      ThermalExpansionUnit: null
    };

    if (editingSegment !== null) {
      // Update existing segment
      const updatedSegments = [...segments];
      updatedSegments[editingSegment] = segment;
      setSegments(updatedSegments);
      console.log('Updated segment at index', editingSegment, segment);
    } else {
      // Add new segment
      setSegments([...segments, segment]);
      console.log('Added new segment', segment);
    }

    resetSegmentForm();
    setGlobalError('');
  };

  const handleEditSegment = (rowData, index) => {
    setGeometryType(rowData.GeometryType);
    setComponentType(rowData.ComponentType);
    setTopMD(rowData.TopMeasuredDepth);
    setBottomMD(rowData.BottomMeasuredDepth);
    setLength(rowData.Length);
    setInnerDiameter(rowData.InnerDiameter);
    setOuterDiameter(rowData.OuterDiameter || 0);
    setShoeTrackLength(rowData.ShoeTrackLength);
    setShoeTrackVolume(rowData.ShoeTrackVolume);
    setAnnularExcess(rowData.AnnularExcess);
    setRatholeLength(rowData.RatholeLength);
    setEditingSegment(index);
  };

  const handleDeleteSegment = (index) => {
    const updatedSegments = segments.filter((_, i) => i !== index);
    setSegments(updatedSegments);
    if (editingSegment === index) {
      resetSegmentForm();
    }
  };

  const handleSubmitData = () => {
    const metadataError = validateJobMetadata();
    if (metadataError) {
      setGlobalError(metadataError);
      return;
    }

    if (segments.length === 0) {
      setGlobalError('Please add at least one geometry segment');
      return;
    }

    // Check validation summary for errors
    if (validationSummary && !validationSummary.canSubmit) {
      setGlobalError(`Cannot submit: ${validationSummary.errors} critical error(s) must be fixed`);
      return;
    }

    // Check if there are outer geometry segments without any inner geometry
    const hasInnerGeometry = segments.some(seg => seg.GeometryType === 'InnerGeometry');
    const hasOuterGeometry = segments.some(seg => seg.GeometryType === 'OuterGeometry');

    if (hasOuterGeometry && !hasInnerGeometry) {
      setGlobalError('Error: Outer geometry (Open Hole, Casing) requires at least one inner geometry segment (Drill Pipe, Casing, or Liner) for volume calculations');
      return;
    }

    // Update all segments with current job metadata
    const updatedSegments = segments.map(seg => ({
      ...seg,
      JobCode: jobCode,
      JobName: jobName,
      WellNumber: wellNumber
    }));

    console.log('Submitting manual data:', updatedSegments);
    onDataSubmit(updatedSegments);
    handleClose();
  };

  const handleClose = () => {
    resetSegmentForm();
    setSegments([]);
    setJobCode('');
    setJobName('');
    setWellNumber('');
    setDefaultShoeTrackLength(null);
    setDefaultShoeTrackVolume(null);
    setDefaultRatholeLength(null);
    setGlobalError('');
    onHide();
  };

  const handleCellEdit = (e) => {
    const { rowData, field, newValue } = e;
    const rowIndex = segments.findIndex(seg => seg.GeometryId === rowData.GeometryId);

    if (rowIndex !== -1) {
      const updatedSegments = [...segments];
      updatedSegments[rowIndex] = {
        ...updatedSegments[rowIndex],
        [field]: newValue
      };

      // Auto-update length if depths change
      if (field === 'TopMeasuredDepth' || field === 'BottomMeasuredDepth') {
        const top = field === 'TopMeasuredDepth' ? newValue : updatedSegments[rowIndex].TopMeasuredDepth;
        const bottom = field === 'BottomMeasuredDepth' ? newValue : updatedSegments[rowIndex].BottomMeasuredDepth;
        if (bottom > top) {
          updatedSegments[rowIndex].Length = bottom - top;
        }
      }

      setSegments(updatedSegments);
    }
  };

  const actionBodyTemplate = (rowData, { rowIndex }) => {
    return (
      <div className="flex gap-2">
        <Button
          icon="pi pi-pencil"
          className="p-button-rounded p-button-text p-button-sm"
          onClick={() => handleEditSegment(rowData, rowIndex)}
          tooltip="Edit"
        />
        <Button
          icon="pi pi-trash"
          className="p-button-rounded p-button-text p-button-sm p-button-danger"
          onClick={() => handleDeleteSegment(rowIndex)}
          tooltip="Delete"
        />
      </div>
    );
  };

  const componentTypes = geometryType === 'InnerGeometry' ? INNER_COMPONENT_TYPES : OUTER_COMPONENT_TYPES;

  // Calculate segment counts by type
  const innerSegmentCount = segments.filter(s => s.GeometryType === 'InnerGeometry').length;
  const outerSegmentCount = segments.filter(s => s.GeometryType === 'OuterGeometry').length;

  // Calculate depth range
  const depthRangeText = segments.length > 0
    ? `${Math.min(...segments.map(s => s.TopMeasuredDepth)).toFixed(0)} - ${Math.max(...segments.map(s => s.BottomMeasuredDepth)).toFixed(0)} ft`
    : 'No segments';

  const dialogFooter = (
    <div className="flex justify-between items-center">
      <div className="flex items-center gap-3">
        <div className="text-vida-gray-300 text-sm font-semibold">
          {segments.length} Total Segment{segments.length !== 1 ? 's' : ''}
        </div>
        {segments.length > 0 && (
          <>
            <div className="text-vida-gray-400 text-xs">
              <i className="pi pi-angle-right text-vida-primary"></i> {innerSegmentCount} Inner • {outerSegmentCount} Outer
            </div>
            <div className="text-vida-gray-400 text-xs">
              <i className="pi pi-arrows-v text-vida-primary"></i> {depthRangeText}
            </div>
          </>
        )}
        {validationSummary && (
          <div className="flex items-center gap-2">
            {validationSummary.errors > 0 && (
              <Badge value={validationSummary.errors} severity="danger" className="text-xs">
                <i className="pi pi-times-circle mr-1"></i>Errors
              </Badge>
            )}
            {validationSummary.warnings > 0 && (
              <Badge value={validationSummary.warnings} severity="warning" className="text-xs">
                <i className="pi pi-exclamation-triangle mr-1"></i>Warnings
              </Badge>
            )}
            {validationSummary.errors === 0 && validationSummary.warnings === 0 && validationSummary.info === 0 && segments.length > 0 && (
              <Badge value="OK" severity="success" className="text-xs">
                <i className="pi pi-check-circle mr-1"></i>Valid
              </Badge>
            )}
          </div>
        )}
      </div>
      <div className="flex gap-2">
        <Button
          label="Cancel"
          icon="pi pi-times"
          onClick={handleClose}
          className="p-button-text"
        />
        <Button
          label="Use This Data"
          icon="pi pi-check"
          onClick={handleSubmitData}
          disabled={segments.length === 0 || (validationSummary && !validationSummary.canSubmit)}
          className="p-button-success"
        />
      </div>
    </div>
  );

  // Get only ERROR and WARNING level validations for compact display
  const criticalValidation = segmentValidation.filter(
    issue => issue.severity === SEVERITY.ERROR || issue.severity === SEVERITY.WARNING
  );

  // Get preview of top validation messages for header tooltip
  const getValidationPreview = () => {
    const allIssues = [...allSegmentsValidation];
    segments.forEach(seg => {
      const segIssues = validateSegmentDimensions(seg);
      allIssues.push(...segIssues);
    });
    return allIssues.slice(0, 3).map(issue => issue.message).join(' • ');
  };

  return (
    <Dialog
      header={
        <div className="flex items-center justify-between w-full">
          <span className="text-lg font-bold">Manual Wellbore Geometry Entry</span>
          {validationSummary && (validationSummary.errors > 0 || validationSummary.warnings > 0) && (
            <div className="flex items-center gap-2 text-sm">
              {validationSummary.errors > 0 && (
                <Chip
                  label={`${validationSummary.errors} Critical Error${validationSummary.errors > 1 ? 's' : ''}`}
                  icon="pi pi-times-circle"
                  className="bg-red-500 text-white text-xs py-1 cursor-help"
                  title={`${validationSummary.errors} error(s) must be fixed before submission. Check Configuration Issues section below.`}
                />
              )}
              {validationSummary.warnings > 0 && (
                <Chip
                  label={`${validationSummary.warnings} Warning${validationSummary.warnings > 1 ? 's' : ''}`}
                  icon="pi pi-exclamation-triangle"
                  className="bg-yellow-500 text-white text-xs py-1 cursor-help"
                  title={`${validationSummary.warnings} warning(s) detected. Data can be submitted but should be reviewed.`}
                />
              )}
            </div>
          )}
          {validationSummary && validationSummary.errors === 0 && validationSummary.warnings === 0 && segments.length > 0 && (
            <div className="flex items-center gap-2">
              <Chip
                label="All Validations Passed"
                icon="pi pi-check-circle"
                className="bg-green-500 text-white text-xs py-1"
              />
            </div>
          )}
        </div>
      }
      visible={visible}
      onHide={handleClose}
      style={{ width: '95vw', maxWidth: '1600px', height: '90vh' }}
      footer={dialogFooter}
      className="manual-data-entry-dialog"
      maximizable
      contentStyle={{ padding: '0.75rem', overflow: 'hidden' }}
    >
      <div className="flex flex-col h-full space-y-3">
        {globalError && (
          <Message severity="error" text={globalError} className="w-full mb-0" />
        )}

        {/* Compact Job Metadata + Validation */}
        <div className="bg-vida-gray-800 p-3 rounded border border-vida-gray-700">
          {/* Row 1: Job Metadata */}
          <div className="grid grid-cols-12 gap-2 mb-2">
            <div className="col-span-3 min-w-0">
              <label className="text-xs text-vida-gray-300 mb-1 block">
                Job Code <span className="text-vida-primary">*</span>
              </label>
              <InputText
                value={jobCode}
                onChange={(e) => setJobCode(e.target.value)}
                placeholder="H204839"
                className="w-full p-inputtext-sm text-xs"
                style={{ fontSize: '11px', padding: '4px 6px' }}
              />
            </div>
            <div className="col-span-4 min-w-0">
              <label className="text-xs text-vida-gray-300 mb-1 block">
                Job Name <span className="text-vida-primary">*</span>
              </label>
              <InputText
                value={jobName}
                onChange={(e) => setJobName(e.target.value)}
                placeholder="Production Casing"
                className="w-full p-inputtext-sm text-xs"
                style={{ fontSize: '11px', padding: '4px 6px' }}
              />
            </div>
            <div className="col-span-2 min-w-0">
              <label className="text-xs text-vida-gray-300 mb-1 block">
                Well # <span className="text-vida-primary">*</span>
              </label>
              <InputText
                value={wellNumber}
                onChange={(e) => setWellNumber(e.target.value)}
                placeholder="1"
                className="w-full p-inputtext-sm text-xs"
                style={{ fontSize: '11px', padding: '4px 6px' }}
              />
            </div>

            {/* Inline Critical Validation Messages */}
            {criticalValidation.length > 0 && (
              <div className="col-span-3 text-xs">
                {criticalValidation.slice(0, 2).map((issue, idx) => (
                  <div
                    key={idx}
                    className={`flex items-center gap-1 ${
                      issue.severity === SEVERITY.ERROR ? 'text-red-400' : 'text-yellow-400'
                    }`}
                  >
                    <i className={`pi ${
                      issue.severity === SEVERITY.ERROR ? 'pi-times-circle' : 'pi-exclamation-triangle'
                    } text-xs`}></i>
                    <span className="truncate">{issue.message}</span>
                  </div>
                ))}
                {criticalValidation.length > 2 && (
                  <span className="text-vida-gray-400">+{criticalValidation.length - 2} more</span>
                )}
              </div>
            )}
          </div>

          {/* Row 2: Default Values */}
          <div className="grid grid-cols-12 gap-2">
            <div className="col-span-3 min-w-0">
              <label className="text-xs text-vida-gray-400 mb-1 block">
                Shoe Track Length (ft)
              </label>
              <InputNumber
                value={defaultShoeTrackLength}
                onValueChange={(e) => setDefaultShoeTrackLength(e.value)}
                mode="decimal"
                minFractionDigits={0}
                maxFractionDigits={2}
                min={0}
                max={9999.99}
                className="w-full p-inputtext-sm text-xs"
                inputStyle={{ fontSize: '11px', width: '100%', padding: '4px 6px' }}
                placeholder="Optional default"
              />
            </div>
            <div className="col-span-3 min-w-0">
              <label className="text-xs text-vida-gray-400 mb-1 block">
                Shoe Track Volume (bbl)
              </label>
              <InputNumber
                value={defaultShoeTrackVolume}
                onValueChange={(e) => setDefaultShoeTrackVolume(e.value)}
                mode="decimal"
                minFractionDigits={0}
                maxFractionDigits={3}
                min={0}
                max={999.999}
                className="w-full p-inputtext-sm text-xs"
                inputStyle={{ fontSize: '11px', width: '100%', padding: '4px 6px' }}
                placeholder="Optional default"
              />
            </div>
            <div className="col-span-3 min-w-0">
              <label className="text-xs text-vida-gray-400 mb-1 block">
                Rathole Length (ft)
              </label>
              <InputNumber
                value={defaultRatholeLength}
                onValueChange={(e) => setDefaultRatholeLength(e.value)}
                mode="decimal"
                minFractionDigits={0}
                maxFractionDigits={2}
                min={0}
                max={9999.99}
                className="w-full p-inputtext-sm text-xs"
                inputStyle={{ fontSize: '11px', width: '100%', padding: '4px 6px' }}
                placeholder="Optional default"
              />
            </div>
            <div className="col-span-3 min-w-0 flex items-end">
              <span className="text-xs text-vida-gray-500 italic">Default values for all segments</span>
            </div>
          </div>
        </div>

        {/* Segment Entry Form - Compact */}
        <div className="bg-vida-gray-900 p-3 rounded border border-vida-gray-700 flex-shrink-0">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <i className={`pi ${editingSegment !== null ? 'pi-pencil' : 'pi-plus-circle'} text-vida-primary text-sm`}></i>
              {editingSegment !== null ? 'Edit Segment' : 'Add Segment'}
            </h3>
            {editingSegment !== null && (
              <Button
                label="Cancel"
                icon="pi pi-times"
                onClick={resetSegmentForm}
                className="p-button-text p-button-sm text-xs"
                style={{ height: '24px' }}
              />
            )}
          </div>

          {/* Row 1: Main Fields */}
          <div className="grid grid-cols-12 gap-2 mb-2">
            {/* Geometry Type */}
            <div className="col-span-2 min-w-0">
              <label className="text-xs text-vida-gray-300 mb-1 block">
                Geometry <span className="text-vida-primary">*</span>
              </label>
              <Dropdown
                value={geometryType}
                options={GEOMETRY_TYPES}
                onChange={(e) => setGeometryType(e.value)}
                className="w-full p-dropdown-sm text-xs"
                style={{ fontSize: '11px' }}
              />
            </div>

            {/* Component Type */}
            <div className="col-span-2 min-w-0">
              <label className="text-xs text-vida-gray-300 mb-1 block">
                Component <span className="text-vida-primary">*</span>
              </label>
              <Dropdown
                value={componentType}
                options={componentTypes}
                onChange={(e) => setComponentType(e.value)}
                className="w-full p-dropdown-sm text-xs"
                style={{ fontSize: '11px' }}
              />
            </div>

            {/* Top MD */}
            <div className="col-span-2 min-w-0">
              <label className="text-xs text-vida-gray-300 mb-1 block">
                Top (ft) <span className="text-vida-primary">*</span>
              </label>
              <InputNumber
                value={topMD}
                onValueChange={(e) => setTopMD(e.value)}
                mode="decimal"
                minFractionDigits={0}
                maxFractionDigits={2}
                min={0}
                max={999999.99}
                className={`w-full p-inputtext-sm text-xs ${errors.topMD ? 'p-invalid' : ''}`}
                inputStyle={{ fontSize: '11px', width: '100%', padding: '4px 6px' }}
              />
            </div>

            {/* Bottom MD */}
            <div className="col-span-2 min-w-0">
              <label className="text-xs text-vida-gray-300 mb-1 block">
                Bottom (ft) <span className="text-vida-primary">*</span>
              </label>
              <InputNumber
                value={bottomMD}
                onValueChange={(e) => setBottomMD(e.value)}
                mode="decimal"
                minFractionDigits={0}
                maxFractionDigits={2}
                min={0}
                max={999999.99}
                className={`w-full p-inputtext-sm text-xs ${errors.bottomMD ? 'p-invalid' : ''}`}
                inputStyle={{ fontSize: '11px', width: '100%', padding: '4px 6px' }}
              />
            </div>

            {/* Length */}
            <div className="col-span-2 min-w-0">
              <label className="text-xs text-vida-gray-300 mb-1 block">
                Length (ft)
              </label>
              <InputNumber
                value={length}
                onValueChange={(e) => setLength(e.value)}
                mode="decimal"
                minFractionDigits={0}
                maxFractionDigits={2}
                min={0}
                max={999999.99}
                className="w-full p-inputtext-sm text-xs"
                inputStyle={{ fontSize: '11px', width: '100%', padding: '4px 6px' }}
                disabled
                tooltip="Auto-calculated"
              />
            </div>

            {/* Inner Diameter */}
            <div className="col-span-1 min-w-0">
              <label className="text-xs text-vida-gray-300 mb-1 block">
                ID <span className="text-vida-primary">*</span>
              </label>
              <InputNumber
                value={innerDiameter}
                onValueChange={(e) => setInnerDiameter(e.value)}
                mode="decimal"
                minFractionDigits={0}
                maxFractionDigits={3}
                min={0}
                max={99.999}
                className={`w-full p-inputtext-sm text-xs ${errors.innerDiameter ? 'p-invalid' : ''}`}
                inputStyle={{ fontSize: '11px', width: '100%', padding: '4px 6px' }}
              />
            </div>

            {/* Outer Diameter - Inner Geometry Only */}
            {geometryType === 'InnerGeometry' ? (
              <div className="col-span-1 min-w-0">
                <label className="text-xs text-vida-gray-300 mb-1 block">
                  OD <span className="text-vida-primary">*</span>
                </label>
                <InputNumber
                  value={outerDiameter}
                  onValueChange={(e) => setOuterDiameter(e.value)}
                  mode="decimal"
                  minFractionDigits={0}
                  maxFractionDigits={3}
                  min={0}
                  max={99.999}
                  className={`w-full p-inputtext-sm text-xs ${errors.outerDiameter ? 'p-invalid' : ''}`}
                  inputStyle={{ fontSize: '11px', width: '100%', padding: '4px 6px' }}
                />
              </div>
            ) : (
              <div className="col-span-1 min-w-0"></div>
            )}
          </div>

          {/* Row 2: Quick Sizes and Optional Fields */}
          <div className="flex flex-wrap items-end gap-2">
            {/* Quick Size Buttons */}
            {getSuggestedSizes(componentType, geometryType) && (
              <div className="flex-1 min-w-[300px]">
                <label className="text-xs text-vida-gray-400 mb-1 block">Quick Sizes (click to use)</label>
                <div className="flex flex-wrap gap-1">
                  {(geometryType === 'InnerGeometry'
                    ? getSuggestedSizes(componentType, geometryType).outerDiameters?.slice(0, 6)
                    : getSuggestedSizes(componentType, geometryType).innerDiameters?.slice(0, 6)
                  )?.map(size => (
                    <Button
                      key={size}
                      label={`${size}"`}
                      icon="pi pi-arrow-right"
                      onClick={() => {
                        if (geometryType === 'InnerGeometry') {
                          setOuterDiameter(size);
                        } else {
                          setInnerDiameter(size);
                        }
                      }}
                      className="p-button-outlined p-button-sm text-xs"
                      style={{ height: '22px', padding: '0 6px', fontSize: '10px' }}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Shoe Track Fields - Inner Geometry Casing Only */}
            {geometryType === 'InnerGeometry' && componentType === 'Casing' && (
              <>
                <div style={{ width: '110px' }}>
                  <label className="text-xs text-vida-gray-400 mb-1 block">
                    Shoe Track (ft)
                  </label>
                  <InputNumber
                    value={shoeTrackLength}
                    onValueChange={(e) => setShoeTrackLength(e.value)}
                    mode="decimal"
                    minFractionDigits={0}
                    maxFractionDigits={2}
                    min={0}
                    max={9999.99}
                    className={`w-full p-inputtext-sm text-xs ${errors.shoeTrackLength ? 'p-invalid' : ''}`}
                    inputStyle={{ fontSize: '11px', width: '100%', padding: '4px 6px' }}
                    placeholder="Optional"
                  />
                  {errors.shoeTrackLength && (
                    <small className="text-red-400 text-xs mt-1 block">{errors.shoeTrackLength}</small>
                  )}
                </div>
                <div style={{ width: '110px' }}>
                  <label className="text-xs text-vida-gray-400 mb-1 block">
                    ST Vol (bbl)
                  </label>
                  <InputNumber
                    value={shoeTrackVolume}
                    onValueChange={(e) => setShoeTrackVolume(e.value)}
                    mode="decimal"
                    minFractionDigits={0}
                    maxFractionDigits={3}
                    min={0}
                    max={999.999}
                    className="w-full p-inputtext-sm text-xs"
                    inputStyle={{ fontSize: '11px', width: '100%', padding: '4px 6px' }}
                    placeholder="Optional"
                  />
                </div>
              </>
            )}

            {/* Annular Excess & Rathole - Outer Geometry Open Hole Only */}
            {geometryType === 'OuterGeometry' && componentType === 'Open Hole' && (
              <>
                <div style={{ width: '110px' }}>
                  <label className="text-xs text-vida-gray-400 mb-1 block">
                    Excess (%)
                  </label>
                  <InputNumber
                    value={annularExcess}
                    onValueChange={(e) => setAnnularExcess(e.value)}
                    mode="decimal"
                    minFractionDigits={0}
                    maxFractionDigits={1}
                    min={0}
                    max={100}
                    className="w-full p-inputtext-sm text-xs"
                    inputStyle={{ fontSize: '11px', width: '100%', padding: '4px 6px' }}
                    placeholder="Optional"
                  />
                </div>
                <div style={{ width: '110px' }}>
                  <label className="text-xs text-vida-gray-400 mb-1 block">
                    Rathole (ft)
                  </label>
                  <InputNumber
                    value={ratholeLength}
                    onValueChange={(e) => setRatholeLength(e.value)}
                    mode="decimal"
                    minFractionDigits={0}
                    maxFractionDigits={2}
                    min={0}
                    max={9999.99}
                    className={`w-full p-inputtext-sm text-xs ${errors.ratholeLength ? 'p-invalid' : ''}`}
                    inputStyle={{ fontSize: '11px', width: '100%', padding: '4px 6px' }}
                    placeholder="Optional"
                  />
                  {errors.ratholeLength && (
                    <small className="text-red-400 text-xs mt-1 block">{errors.ratholeLength}</small>
                  )}
                </div>
              </>
            )}

            {/* Action Button */}
            <div className="ml-auto">
              <label className="text-xs text-transparent mb-1 block">Action</label>
              <Button
                label={editingSegment !== null ? 'Update' : 'Add'}
                icon={`pi ${editingSegment !== null ? 'pi-check' : 'pi-plus'}`}
                onClick={handleAddOrUpdateSegment}
                className="p-button-success p-button-sm"
                style={{ height: '28px', fontSize: '11px' }}
              />
            </div>
          </div>
        </div>

        {/* Cross-Segment Validation Messages */}
        {allSegmentsValidation.length > 0 && (
          <div className="bg-vida-gray-900 border-2 border-yellow-600 rounded p-3 flex-shrink-0">
            <div className="flex items-center gap-2 mb-2">
              <i className="pi pi-exclamation-triangle text-yellow-400 text-base"></i>
              <span className="text-sm font-bold text-yellow-400">Wellbore Configuration Issues</span>
            </div>
            <div className="space-y-2 pl-1">
              {allSegmentsValidation.slice(0, 5).map((issue, idx) => (
                <div key={idx} className="flex items-start gap-2">
                  <i className={`pi ${
                    issue.severity === SEVERITY.ERROR ? 'pi-times-circle text-red-400' : 'pi-exclamation-triangle text-yellow-400'
                  } text-sm mt-0.5 flex-shrink-0`}></i>
                  <span className={`text-xs ${
                    issue.severity === SEVERITY.ERROR ? 'text-red-300' : 'text-yellow-300'
                  }`}>{issue.message}</span>
                </div>
              ))}
              {allSegmentsValidation.length > 5 && (
                <div className="text-xs text-vida-gray-400 italic pl-6">
                  +{allSegmentsValidation.length - 5} more issue{allSegmentsValidation.length - 5 > 1 ? 's' : ''}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Segments Table - Compact & Scrollable */}
        {segments.length > 0 && (
          <div className="flex-1 overflow-hidden flex flex-col">
            <div className="flex items-center justify-between mb-2 flex-shrink-0">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <i className="pi pi-list text-vida-primary text-sm"></i>
                Segments ({segments.length})
              </h3>
            </div>
            <div className="overflow-auto flex-1 border border-vida-gray-700 rounded bg-vida-gray-800">
              <DataTable
                value={segments}
                size="small"
                className="p-datatable-sm text-xs"
                scrollable
                scrollHeight="flex"
                showGridlines
                stripedRows
              >
                <Column
                  field="GeometryType"
                  header="Type"
                  style={{ width: '100px', fontSize: '11px' }}
                  body={(rowData) => (
                    <span className="text-xs">
                      {rowData.GeometryType === 'InnerGeometry' ? 'Inner' : 'Outer'}
                    </span>
                  )}
                />
                <Column
                  field="ComponentType"
                  header="Component"
                  style={{ width: '110px', fontSize: '11px' }}
                  body={(rowData) => <span className="text-xs">{rowData.ComponentType}</span>}
                />
                <Column
                  field="TopMeasuredDepth"
                  header="Top (ft)"
                  style={{ width: '85px', fontSize: '11px' }}
                  body={(rowData) => <span className="text-xs">{rowData.TopMeasuredDepth.toFixed(1)}</span>}
                />
                <Column
                  field="BottomMeasuredDepth"
                  header="Bottom (ft)"
                  style={{ width: '95px', fontSize: '11px' }}
                  body={(rowData) => <span className="text-xs">{rowData.BottomMeasuredDepth.toFixed(1)}</span>}
                />
                <Column
                  field="Length"
                  header="Length (ft)"
                  style={{ width: '90px', fontSize: '11px' }}
                  body={(rowData) => <span className="text-xs">{rowData.Length.toFixed(1)}</span>}
                />
                <Column
                  field="InnerDiameter"
                  header="ID (in)"
                  style={{ width: '75px', fontSize: '11px' }}
                  body={(rowData) => <span className="text-xs">{rowData.InnerDiameter.toFixed(3)}</span>}
                />
                <Column
                  field="OuterDiameter"
                  header="OD (in)"
                  style={{ width: '75px', fontSize: '11px' }}
                  body={(rowData) => (
                    <span className="text-xs">{rowData.OuterDiameter ? rowData.OuterDiameter.toFixed(3) : '-'}</span>
                  )}
                />
                <Column
                  field="AnnularExcess"
                  header="Excess"
                  style={{ width: '70px', fontSize: '11px' }}
                  body={(rowData) => (
                    <span className="text-xs">{rowData.AnnularExcess ? `${rowData.AnnularExcess}%` : '-'}</span>
                  )}
                />
                <Column
                  field="RatholeLength"
                  header="Rathole"
                  style={{ width: '75px', fontSize: '11px' }}
                  body={(rowData) => (
                    <span className="text-xs">{rowData.RatholeLength ? `${rowData.RatholeLength} ft` : '-'}</span>
                  )}
                />
                <Column
                  header="Actions"
                  body={actionBodyTemplate}
                  style={{ width: '80px', fontSize: '11px' }}
                  frozen
                  alignFrozen="right"
                />
              </DataTable>
            </div>
          </div>
        )}
      </div>
    </Dialog>
  );
}