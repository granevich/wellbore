import React, { useState } from 'react';
import { BookOpen, X, FileText } from 'lucide-react';

// Import markdown files as raw text
import wellboreGeometryMd from '../docs/01-wellbore-geometry.md?raw';
import calculationsMd from '../docs/wellbore-circulated-mud-volume-calculations.md?raw';

export default function HelpDocumentation({ isOpen, onClose }) {
  const [activeDoc, setActiveDoc] = useState('geometry');

  if (!isOpen) return null;

  const documents = [
    {
      id: 'geometry',
      title: 'Wellbore Geometry Fundamentals',
      icon: BookOpen,
      content: wellboreGeometryMd
    },
    {
      id: 'calculations',
      title: 'Volume Calculations',
      icon: FileText,
      content: calculationsMd
    }
  ];

  const activeDocument = documents.find(d => d.id === activeDoc);

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-6xl w-full max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-slate-200">
          <div className="flex items-center space-x-3">
            <BookOpen className="w-6 h-6 text-vida-primary" />
            <h2 className="text-2xl font-bold text-slate-900">Documentation</h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
          >
            <X className="w-6 h-6 text-slate-600" />
          </button>
        </div>

        {/* Document Tabs */}
        <div className="flex border-b border-slate-200 bg-slate-50">
          {documents.map((doc) => {
            const Icon = doc.icon;
            return (
              <button
                key={doc.id}
                onClick={() => setActiveDoc(doc.id)}
                className={`flex items-center space-x-2 px-6 py-4 border-b-2 transition-colors ${
                  activeDoc === doc.id
                    ? 'border-vida-primary text-vida-gray-900 bg-white font-semibold'
                    : 'border-transparent text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span>{doc.title}</span>
              </button>
            );
          })}
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-8 bg-white">
          <div className="max-w-4xl mx-auto">
            <MarkdownRenderer content={activeDocument?.content || ''} />
          </div>
        </div>
      </div>
    </div>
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
