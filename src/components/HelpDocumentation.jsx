import React, { useState } from 'react';
import { Dialog } from 'primereact/dialog';
import { TabView, TabPanel } from 'primereact/tabview';

// Import markdown files as raw text
import wellboreGeometryMd from '../docs/01-wellbore-geometry.md?raw';
import calculationsMd from '../docs/wellbore-circulated-mud-volume-calculations.md?raw';

export default function HelpDocumentation({ isOpen, onClose }) {
  const [activeDoc, setActiveDoc] = useState('geometry');

  if (!isOpen) return null;

  return (
    <Dialog
      visible={isOpen}
      onHide={onClose}
      header={
        <div className="flex items-center gap-2">
          <i className="pi pi-book text-vida-primary"></i>
          <span>Documentation</span>
        </div>
      }
      style={{ width: '90vw', maxWidth: '1200px' }}
      maximizable
      modal
    >
      <TabView activeIndex={activeDoc === 'geometry' ? 0 : 1} onTabChange={(e) => setActiveDoc(e.index === 0 ? 'geometry' : 'calculations')}>
        <TabPanel header="Wellbore Geometry Fundamentals" leftIcon="pi pi-book mr-2">
          <div className="max-w-4xl mx-auto">
            <MarkdownRenderer content={wellboreGeometryMd} />
          </div>
        </TabPanel>
        <TabPanel header="Volume Calculations" leftIcon="pi pi-file mr-2">
          <div className="max-w-4xl mx-auto">
            <MarkdownRenderer content={calculationsMd} />
          </div>
        </TabPanel>
      </TabView>
    </Dialog>
  );
}

// Simple Markdown Renderer
function MarkdownRenderer({ content }) {
  const lines = content.split('\n');
  const elements = [];
  let currentElement = { type: 'p', content: [] };
  let inCodeBlock = false;
  let codeLanguage = '';
  
  lines.forEach((line) => {
    // Code blocks
    if (line.startsWith('```')) {
      if (inCodeBlock) {
        elements.push(currentElement);
        currentElement = { type: 'p', content: [] };
        inCodeBlock = false;
        codeLanguage = '';
      } else {
        if (currentElement.content.length > 0) {
          elements.push(currentElement);
        }
        codeLanguage = line.substring(3).trim();
        currentElement = { type: 'code', content: [], language: codeLanguage };
        inCodeBlock = true;
      }
      return;
    }
    
    if (inCodeBlock) {
      currentElement.content.push(line);
      return;
    }
    
    // Headers
    if (line.startsWith('# ')) {
      if (currentElement.content.length > 0) {
        elements.push(currentElement);
        currentElement = { type: 'p', content: [] };
      }
      elements.push({ type: 'h1', content: line.substring(2) });
    } else if (line.startsWith('## ')) {
      if (currentElement.content.length > 0) {
        elements.push(currentElement);
        currentElement = { type: 'p', content: [] };
      }
      elements.push({ type: 'h2', content: line.substring(3) });
    } else if (line.startsWith('### ')) {
      if (currentElement.content.length > 0) {
        elements.push(currentElement);
        currentElement = { type: 'p', content: [] };
      }
      elements.push({ type: 'h3', content: line.substring(4) });
    } else if (line.startsWith('#### ')) {
      if (currentElement.content.length > 0) {
        elements.push(currentElement);
        currentElement = { type: 'p', content: [] };
      }
      elements.push({ type: 'h4', content: line.substring(5) });
    }
    // Lists
    else if (line.match(/^[\s]*[-*]\s/)) {
      if (currentElement.type !== 'ul') {
        if (currentElement.content.length > 0) {
          elements.push(currentElement);
        }
        currentElement = { type: 'ul', content: [] };
      }
      currentElement.content.push(line.replace(/^[\s]*[-*]\s/, ''));
    }
    // Horizontal rule
    else if (line.match(/^---+$/)) {
      if (currentElement.content.length > 0) {
        elements.push(currentElement);
        currentElement = { type: 'p', content: [] };
      }
      elements.push({ type: 'hr' });
    }
    // Empty line
    else if (line.trim() === '') {
      if (currentElement.content.length > 0) {
        elements.push(currentElement);
        currentElement = { type: 'p', content: [] };
      }
    }
    // Regular text
    else {
      if (currentElement.type === 'ul' && !line.match(/^[\s]*[-*]\s/)) {
        elements.push(currentElement);
        currentElement = { type: 'p', content: [line] };
      } else {
        currentElement.content.push(line);
      }
    }
  });
  
  if (currentElement.content.length > 0) {
    elements.push(currentElement);
  }
  
  return (
    <div className="markdown-content">
      {elements.map((element, index) => {
        switch (element.type) {
          case 'h1':
            return (
              <h1 key={index} className="text-4xl font-bold text-slate-900 mt-8 mb-4 pb-2 border-b-2 border-slate-200">
                {element.content}
              </h1>
            );
          case 'h2':
            return (
              <h2 key={index} className="text-3xl font-bold text-slate-900 mt-8 mb-4">
                {element.content}
              </h2>
            );
          case 'h3':
            return (
              <h3 key={index} className="text-2xl font-semibold text-slate-900 mt-6 mb-3">
                {element.content}
              </h3>
            );
          case 'h4':
            return (
              <h4 key={index} className="text-xl font-semibold text-slate-800 mt-4 mb-2">
                {element.content}
              </h4>
            );
          case 'code':
            return (
              <pre key={index} className="bg-slate-900 text-slate-100 rounded-lg p-4 overflow-x-auto my-4 text-sm">
                <code>{element.content.join('\n')}</code>
              </pre>
            );
          case 'ul':
            return (
              <ul key={index} className="list-disc pl-6 my-4 space-y-2 text-slate-700">
                {element.content.map((item, i) => (
                  <li key={i} className="leading-relaxed">{item}</li>
                ))}
              </ul>
            );
          case 'hr':
            return <hr key={index} className="my-8 border-slate-300" />;
          case 'p':
            const text = element.content.join(' ');
            if (text.trim() === '') return null;
            // Handle bold text **text**
            const formattedText = text.split(/(\*\*[^*]+\*\*)/).map((part, i) => {
              if (part.startsWith('**') && part.endsWith('**')) {
                return <strong key={i}>{part.slice(2, -2)}</strong>;
              }
              return part;
            });
            return (
              <p key={index} className="text-slate-700 my-4 leading-relaxed">
                {formattedText}
              </p>
            );
          default:
            return null;
        }
      })}
    </div>
  );
}
