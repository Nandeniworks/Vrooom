import React, { useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line, CartesianGrid } from 'recharts';
import { Users, Car, DollarSign, Activity, LogOut, MessageCircle, LayoutDashboard, AlertTriangle, CheckCircle, Clock } from 'lucide-react';
import { MOCK_COMPLAINTS } from '../../constants';
import { Complaint } from '../../types';

const data = [
  { name: 'Mon', rides: 400, rev: 24000 },
  { name: 'Tue', rides: 300, rev: 18000 },
  { name: 'Wed', rides: 550, rev: 35000 },
  { name: 'Thu', rides: 450, rev: 28000 },
  { name: 'Fri', rides: 700, rev: 45000 },
  { name: 'Sat', rides: 900, rev: 60000 },
  { name: 'Sun', rides: 850, rev: 55000 },
];

const AdminDashboard: React.FC<{ onLogout: () => void }> = ({ onLogout }) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'complaints'>('overview');
  const [complaints, setComplaints] = useState<Complaint[]>(MOCK_COMPLAINTS);

  const handleResolve = (id: string) => {
    setComplaints(prev => prev.map(c => c.id === id ? { ...c, status: 'RESOLVED' } : c));
  };

  const getPriorityColor = (p: string) => {
      switch(p) {
          case 'HIGH': return 'text-red-600 bg-red-100 border-red-200';
          case 'MEDIUM': return 'text-orange-600 bg-orange-100 border-orange-200';
          default: return 'text-blue-600 bg-blue-100 border-blue-200';
      }
  };

  return (
    <div className="h-full w-full bg-slate-50 flex overflow-hidden">
      
      {/* Sidebar */}
      <div className="w-64 bg-slate-900 text-white flex flex-col shadow-2xl z-20">
          <div className="p-6">
              <h1 className="text-2xl font-bold tracking-tight">Vrooom Admin</h1>
              <p className="text-slate-400 text-xs">Management Console</p>
          </div>
          
          <div className="flex-1 px-4 space-y-2">
              <button 
                onClick={() => setActiveTab('overview')}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeTab === 'overview' ? 'bg-sky-600 shadow-lg shadow-sky-900/50 text-white' : 'text-slate-400 hover:bg-slate-800'}`}
              >
                  <LayoutDashboard size={20} />
                  <span className="font-medium">Overview</span>
              </button>

              <button 
                onClick={() => setActiveTab('complaints')}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeTab === 'complaints' ? 'bg-sky-600 shadow-lg shadow-sky-900/50 text-white' : 'text-slate-400 hover:bg-slate-800'}`}
              >
                  <MessageCircle size={20} />
                  <div className="flex-1 flex justify-between items-center">
                      <span className="font-medium">Complaints</span>
                      {complaints.filter(c => c.status === 'PENDING').length > 0 && (
                          <span className="bg-red-500 text-white text-[10px] px-2 py-0.5 rounded-full">
                              {complaints.filter(c => c.status === 'PENDING').length}
                          </span>
                      )}
                  </div>
              </button>
          </div>

          <div className="p-4 border-t border-slate-800">
              <button onClick={onLogout} className="flex items-center gap-2 text-red-400 hover:text-red-300 transition-colors w-full px-4 py-2">
                  <LogOut size={18} /> Logout
              </button>
          </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-y-auto p-6 md:p-10">
          
          {/* OVERVIEW TAB */}
          {activeTab === 'overview' && (
              <div className="max-w-7xl mx-auto animate-fade-in">
                  <div className="mb-8">
                      <h2 className="text-3xl font-bold text-slate-900">Dashboard Overview</h2>
                      <p className="text-slate-500">Real-time platform metrics</p>
                  </div>

                  {/* Stats Cards */}
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
                      {[
                          { title: "Total Users", val: "12,450", icon: <Users className="text-blue-600" />, color: "bg-blue-100" },
                          { title: "Active Drivers", val: "485", icon: <Car className="text-green-600" />, color: "bg-green-100" },
                          { title: "Total Revenue", val: "₹2.4M", icon: <DollarSign className="text-yellow-600" />, color: "bg-yellow-100" },
                          { title: "Growth", val: "+18%", icon: <Activity className="text-purple-600" />, color: "bg-purple-100" }
                      ].map((stat, idx) => (
                          <div key={idx} className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex items-center gap-4 hover:shadow-md transition-shadow">
                              <div className={`p-4 rounded-full ${stat.color}`}>
                                  {stat.icon}
                              </div>
                              <div>
                                  <p className="text-slate-500 text-sm font-medium">{stat.title}</p>
                                  <h3 className="text-2xl font-bold text-slate-800">{stat.val}</h3>
                              </div>
                          </div>
                      ))}
                  </div>

                  {/* Charts */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
                          <h3 className="text-lg font-bold text-slate-800 mb-6">Weekly Rides</h3>
                          <div className="h-64">
                              <ResponsiveContainer width="100%" height="100%">
                                  <BarChart data={data}>
                                      <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                      <XAxis dataKey="name" axisLine={false} tickLine={false} />
                                      <YAxis axisLine={false} tickLine={false} />
                                      <Tooltip cursor={{fill: '#f1f5f9'}} contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)'}} />
                                      <Bar dataKey="rides" fill="#0ea5e9" radius={[4, 4, 0, 0]} />
                                  </BarChart>
                              </ResponsiveContainer>
                          </div>
                      </div>

                      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
                          <h3 className="text-lg font-bold text-slate-800 mb-6">Revenue Trend</h3>
                          <div className="h-64">
                              <ResponsiveContainer width="100%" height="100%">
                                  <LineChart data={data}>
                                      <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                      <XAxis dataKey="name" axisLine={false} tickLine={false} />
                                      <YAxis axisLine={false} tickLine={false} />
                                      <Tooltip contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)'}} />
                                      <Line type="monotone" dataKey="rev" stroke="#10b981" strokeWidth={3} dot={{r: 4}} activeDot={{r: 6}} />
                                  </LineChart>
                              </ResponsiveContainer>
                          </div>
                      </div>
                  </div>
              </div>
          )}

          {/* COMPLAINTS TAB */}
          {activeTab === 'complaints' && (
              <div className="max-w-6xl mx-auto animate-fade-in">
                  <div className="mb-8 flex justify-between items-end">
                      <div>
                          <h2 className="text-3xl font-bold text-slate-900">User Complaints</h2>
                          <p className="text-slate-500">Manage and resolve user issues</p>
                      </div>
                      <div className="flex gap-4">
                           <div className="bg-white px-4 py-2 rounded-lg shadow-sm border border-slate-200 text-center">
                               <p className="text-xs text-slate-500 uppercase font-bold">Pending</p>
                               <p className="text-xl font-bold text-red-600">{complaints.filter(c => c.status === 'PENDING').length}</p>
                           </div>
                           <div className="bg-white px-4 py-2 rounded-lg shadow-sm border border-slate-200 text-center">
                               <p className="text-xs text-slate-500 uppercase font-bold">Resolved</p>
                               <p className="text-xl font-bold text-green-600">{complaints.filter(c => c.status === 'RESOLVED').length}</p>
                           </div>
                      </div>
                  </div>

                  <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                      <table className="w-full text-left border-collapse">
                          <thead>
                              <tr className="bg-slate-50 border-b border-slate-200 text-xs text-slate-500 uppercase tracking-wider">
                                  <th className="p-4 font-semibold">Complaint ID</th>
                                  <th className="p-4 font-semibold">User & Ride</th>
                                  <th className="p-4 font-semibold w-1/3">Issue Description</th>
                                  <th className="p-4 font-semibold">Priority</th>
                                  <th className="p-4 font-semibold">Date</th>
                                  <th className="p-4 font-semibold">Status</th>
                                  <th className="p-4 font-semibold text-right">Action</th>
                              </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                              {complaints.map((c) => (
                                  <tr key={c.id} className="hover:bg-slate-50 transition-colors group">
                                      <td className="p-4 font-mono text-sm text-slate-600">{c.id}</td>
                                      <td className="p-4">
                                          <p className="font-bold text-slate-800 text-sm">{c.userName}</p>
                                          <p className="text-xs text-slate-500 bg-slate-100 inline-block px-1 rounded mt-1">{c.rideId}</p>
                                      </td>
                                      <td className="p-4 text-sm text-slate-700 leading-relaxed">
                                          {c.issue}
                                      </td>
                                      <td className="p-4">
                                          <span className={`text-[10px] font-bold px-2 py-1 rounded-full border ${getPriorityColor(c.priority)}`}>
                                              {c.priority}
                                          </span>
                                      </td>
                                      <td className="p-4 text-sm text-slate-500">
                                          {c.date}
                                      </td>
                                      <td className="p-4">
                                          {c.status === 'PENDING' ? (
                                              <span className="flex items-center gap-1 text-xs font-bold text-red-500">
                                                  <AlertTriangle size={12} /> Pending
                                              </span>
                                          ) : (
                                              <span className="flex items-center gap-1 text-xs font-bold text-green-600">
                                                  <CheckCircle size={12} /> Resolved
                                              </span>
                                          )}
                                      </td>
                                      <td className="p-4 text-right">
                                          {c.status === 'PENDING' ? (
                                              <button 
                                                  onClick={() => handleResolve(c.id)}
                                                  className="bg-slate-900 text-white text-xs px-3 py-1.5 rounded-lg hover:bg-slate-800 transition-colors shadow-sm"
                                              >
                                                  Resolve
                                              </button>
                                          ) : (
                                              <span className="text-slate-300 text-xs italic">No actions</span>
                                          )}
                                      </td>
                                  </tr>
                              ))}
                          </tbody>
                      </table>
                      {complaints.length === 0 && (
                          <div className="p-10 text-center text-slate-400">
                              No complaints found.
                          </div>
                      )}
                  </div>
              </div>
          )}
      </div>
    </div>
  );
};

export default AdminDashboard;