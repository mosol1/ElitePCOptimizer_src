import React, { useState } from 'react';
import { Search, AlertCircle, Wrench, Settings2, Zap, Shield, Cpu, Network, Database, HardDrive } from 'lucide-react';

interface Fix {
  id: number;
  title: string;
  description: string;
  icon: React.ReactNode;
  severity: 'high' | 'medium' | 'low';
}

function Fixes() {
  const [searchQuery, setSearchQuery] = useState('');

  const fixes: Fix[] = [
    {
      id: 1,
      title: 'System Performance Optimization',
      description: 'Optimize system performance by clearing cache and temporary files',
      icon: <Zap className="w-6 h-6" />,
      severity: 'medium'
    },
    {
      id: 2,
      title: 'Security Updates',
      description: 'Install latest security patches and update firewall settings',
      icon: <Shield className="w-6 h-6" />,
      severity: 'high'
    },
    {
      id: 3,
      title: 'Driver Updates',
      description: 'Update system drivers to latest compatible versions',
      icon: <Cpu className="w-6 h-6" />,
      severity: 'medium'
    },
    {
      id: 4,
      title: 'Network Configuration',
      description: 'Optimize network settings for better connectivity',
      icon: <Network className="w-6 h-6" />,
      severity: 'low'
    },
    {
      id: 5,
      title: 'Database Maintenance',
      description: 'Perform database optimization and cleanup',
      icon: <Database className="w-6 h-6" />,
      severity: 'high'
    },
    {
      id: 6,
      title: 'Storage Cleanup',
      description: 'Clean up unnecessary files and optimize storage',
      icon: <HardDrive className="w-6 h-6" />,
      severity: 'medium'
    }
  ];

  const filteredFixes = fixes.filter(fix =>
    fix.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    fix.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'high':
        return 'bg-red-100 text-red-800';
      case 'medium':
        return 'bg-yellow-100 text-yellow-800';
      case 'low':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="space-y-2">
        <div className="max-w-7xl mx-auto px-4 py-8">
            <div className="flex items-center justify-between mb-8">
            <div>
                <h1 className="text-3xl font-bold">System Fixes</h1>
                <p className="mt-2 text-gray-500">Manage and Fix a certain broken or disabled feature</p>
            </div>
            <Settings2 className="w-8 h-8 text-gray-500" />
            </div>

            <div className="relative mb-6">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search className="h-5 w-5 text-gray-400" />
            </div>
            <input
                type="text"
                className="block w-full pl-10 pr-3 py-2 border secondary-frame-container hover:bg-[#141316] rounded-lg leading-5  placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                placeholder="Search fixes..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
            />
            </div>
            <div className="h-[580px] overflow-y-auto custom-scrollbar">

            <div className="grid gap-6">
            {filteredFixes.map((fix) => (
                <div
                key={fix.id}
                className="secondary-frame-container hover:bg-[#141316] rounded-lg shadow-sm p-6 transition-all hover:shadow-md"
                >
                <div className="flex items-start justify-between">
                    <div className="flex items-start space-x-4">
                    <div className="p-2 border-white/20 bg-[#1b1b1b] backdrop-blur-md shadow-lg rounded-lg">
                        {fix.icon}
                    </div>
                    <div>
                        <h3 className="text-lg font-semibold text-[#d4d4d4]">{fix.title}</h3>
                        <p className="mt-1 text-gray-600">{fix.description}</p>
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium mt-2 bg-[#1b1b1b] ${getSeverityColor(fix.severity)}`}>
                        {fix.severity.charAt(0).toUpperCase() + fix.severity.slice(1)} Priority
                        </span>
                    </div>
                    </div>
                    <button
                    className="inline-flex items-center px-4 py-2 text-sm font-medium rounded-md text-white shad-button_accent"
                    >
                    <Wrench className="w-4 h-4 mr-2" />
                    Fix Now
                    </button>
                </div>
                </div>
            ))}
            </div>

            {filteredFixes.length === 0 && (
            <div className="text-center py-12">
                <AlertCircle className="mx-auto h-12 w-12 text-gray-400" />
                <h3 className="mt-2 text-sm font-medium text-gray-900">No fixes found</h3>
                <p className="mt-1 text-sm text-gray-500">Try adjusting your search terms.</p>
            </div>
            )}
            </div>
        </div>
    </div>
  );
}

export default Fixes;