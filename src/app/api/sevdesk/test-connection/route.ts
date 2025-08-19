/**
 * SevDesk Connection Test API Route
 * Tests the connection to SevDesk API
 */

import { NextRequest, NextResponse } from 'next/server';
import { sevdeskService } from '../../../../services/sevdeskService';

export async function GET(request: NextRequest) {
  try {
    console.log('Testing SevDesk connection...');
    
    const isConnected = await sevdeskService.testConnection();
    
    if (isConnected) {
      return NextResponse.json({
        success: true,
        message: 'SevDesk connection successful',
        timestamp: new Date().toISOString()
      });
    } else {
      return NextResponse.json({
        success: false,
        message: 'SevDesk connection failed',
        timestamp: new Date().toISOString()
      }, { status: 503 });
    }
    
  } catch (error) {
    console.error('SevDesk connection test error:', error);
    
    return NextResponse.json({
      success: false,
      message: 'SevDesk connection test failed',
      error: error instanceof Error ? error.message : 'Unknown error',
      timestamp: new Date().toISOString()
    }, { status: 500 });
  }
}