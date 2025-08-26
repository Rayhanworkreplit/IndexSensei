# Overview

This is a Bulk Google Index Checker application that allows users to upload a text file containing URLs and automatically check if those URLs are indexed by Google. The tool uses headless browser automation via Playwright to perform "site:" queries on Google and analyze the results to determine indexing status. It provides a web-based interface for uploading URL lists, monitoring progress in real-time, and downloading results as CSV files.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: Traditional server-rendered Flask templates with Bootstrap for styling
- **Real-time Updates**: Server-Sent Events (SSE) for live progress tracking during URL checking
- **UI Components**: 
  - File upload interface for URL lists (TXT format)
  - Real-time progress monitoring with log display
  - Results visualization and CSV download functionality
  - Admin panel for configuration management
- **Styling**: Bootstrap dark theme with custom CSS for specialized components like log containers

## Backend Architecture
- **Framework**: Flask web application with async/await support for concurrent operations
- **Core Processing**: Asynchronous URL checking using Playwright for headless browser automation
- **Threading Model**: Background processing with global state management for progress tracking
- **File Handling**: 
  - Secure file uploads with validation
  - Structured directory organization (uploads/, results/, logs/)
  - CSV export functionality for results
- **Authentication**: Optional password protection via environment variables

## Web Scraping Strategy
- **Browser Automation**: Playwright with Chromium for realistic Google search simulation
- **Anti-Detection Measures**:
  - User agent rotation
  - Random delays between requests
  - Real browser environment to avoid bot detection
- **Search Strategy**: Uses Google "site:" queries to check URL indexing status
- **Result Analysis**: Multiple parsing strategies including result count extraction and "no results" marker detection

## Data Processing Pipeline
- **Input**: Text files with URLs (one per line, comments supported)
- **Processing**: Concurrent async checking with configurable delays and retry logic
- **Output**: Structured results with indexing status, confidence scores, and detailed metrics
- **Storage**: File-based storage for uploads, results, and processing logs

## Configuration Management
- **Environment Variables**: Used for sensitive settings like access passwords
- **Runtime Configuration**: Adjustable parameters for delays, timeouts, and processing behavior
- **Directory Structure**: Automatic creation of required directories on startup

# External Dependencies

## Core Web Framework
- **Flask**: Primary web framework for HTTP handling and template rendering
- **Werkzeug**: WSGI utilities and secure filename handling

## Browser Automation
- **Playwright**: Headless browser automation for Google search queries
- **Chromium**: Browser engine for realistic web scraping

## HTML Parsing and Analysis
- **BeautifulSoup4**: HTML parsing for search result analysis
- **lxml**: Fast XML/HTML parsing backend
- **Regular Expressions**: Pattern matching for result count extraction

## Frontend Libraries (CDN)
- **Bootstrap**: UI framework for responsive design and dark theme
- **Font Awesome**: Icon library for UI elements
- **Bootstrap JavaScript**: Interactive components and modal functionality

## Data Processing
- **CSV**: Built-in Python module for results export
- **Pathlib**: Modern file system path handling
- **JSON**: Data serialization for progress tracking and configuration

## Infrastructure
- **Environment Variables**: Configuration management for deployment
- **File System**: Local storage for uploads, results, and logs
- **Threading**: Background processing for concurrent URL checking
- **Logging**: Comprehensive logging system for debugging and monitoring