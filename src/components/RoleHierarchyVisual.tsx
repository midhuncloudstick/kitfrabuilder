import React, { useEffect, useState, useRef } from 'react';
import { UserRound, ChevronDown, Briefcase } from "lucide-react"; 
import { motion, AnimatePresence } from "framer-motion";
import { Role } from '@/types/role';
import { toast } from 'sonner';
import { getRoleListByHierarchy } from '@/redux/slices/deparmentSlice';
import { useDispatch } from 'react-redux';
import { AppDispatch } from '@/redux/store';
import { useAppSelector } from '@/redux/hooks';

interface RoleHierarchyVisualProps {
  roles: Role[];
  onReorder: (newRoles: Role[]) => void;
}

const RoleHierarchyVisual: React.FC<RoleHierarchyVisualProps> = ({ roles, onReorder }) => {
  const dispatch = useDispatch<AppDispatch>()
  const rolesWithHierarchy = useAppSelector((state) => state.departments.hierarchy)
  const [rolesData, setRolesData] = useState<{ data: Role[] } | null>(null);
  
  // New state for collapse/expand functionality (Crucial UX enhancement)
  const [expandedRoles, setExpandedRoles] = useState<Record<string, boolean>>({});

  const contentRef = useRef<HTMLDivElement>(null);
  const [isContentOverflowing, setIsContentOverflowing] = useState(false);

  // --- Data Fetching Logic (Standard) ---
  const getHierarchy = async () => {
    try {
      await dispatch(getRoleListByHierarchy()).unwrap()
    } catch (error: any) {
      console.error("Error fetching roles:", error);
      toast.error("Error fetching roles: " + (error.error || error));
    }
  }

  useEffect(() => {
    getHierarchy()
  }, [])

  useEffect(() => {
    setRolesData({ data: rolesWithHierarchy });
    // Initialize root as expanded
    if (rolesWithHierarchy?.length) {
      setExpandedRoles({ [rolesWithHierarchy[0].id]: true });
    }
  }, [rolesWithHierarchy])

  // --- Overflow Check Logic (Standard) ---
  useEffect(() => {
    const checkOverflow = () => {
      if (contentRef.current) {
        setIsContentOverflowing(contentRef.current.scrollHeight > contentRef.current.clientHeight);
      }
    };

    checkOverflow();
    window.addEventListener('resize', checkOverflow);

    return () => window.removeEventListener('resize', checkOverflow);
  }, [rolesData]);

  // --- New Collapse/Expand Toggle Function ---
  const toggleRole = (roleId: string) => {
    setExpandedRoles(prev => ({
      ...prev,
      [roleId]: !prev[roleId]
    }));
  };
  
  // --- Enhanced Role Rendering ---
  const renderRole = (role: Role, level = 0) => {
    const children = role.sub_roles || [];
    const hasChildren = children.length > 0;
    const isExpanded = expandedRoles[role.id] || false;
    
    // UI enhancement: Use a lighter primary color variant for the root node
    const baseColor = level === 0 ? 'bg-primary dark:bg-primary/90' : 'bg-white dark:bg-gray-800';
    const textColor = level === 0 ? 'text-white' : 'text-gray-800 dark:text-gray-100';
    const subTextColor = level === 0 ? 'text-white/80' : 'text-gray-500 dark:text-gray-400';
    const borderColor = level === 0 ? 'border-primary/50' : 'border-gray-200 dark:border-gray-700';

    // Minimalist Card Style
    const cardContent = (
      <motion.div
        whileHover={{ scale: 1.02 }} // Subtle scale for modern interaction
        className={`flex items-center space-x-3 p-4 rounded-xl shadow-lg hover:shadow-xl transition-all duration-200 cursor-pointer w-[240px] border ${borderColor} ${baseColor}`}
        onClick={hasChildren ? () => toggleRole(role.id) : undefined}
      >
        {/* Icon Area */}
        <div className={`p-2 rounded-full ${level === 0 ? 'bg-white/20' : 'bg-blue-50 dark:bg-primary/20'} flex items-center justify-center`}>
          <Briefcase className={`w-5 h-5 ${level === 0 ? 'text-white' : 'text-primary'}`} />
        </div>
        
        {/* Text Details */}
        <div className="flex flex-col text-left flex-grow truncate">
            <span className={`text-base font-semibold truncate ${textColor}`}>{role.name}</span>
            <span className={`text-xs ${subTextColor}`}>
                {hasChildren ? `${children.length} Sub-Role${children.length > 1 ? 's' : ''}` : 'No Direct Reports'}
            </span>
        </div>
        
        {/* Collapse Toggle */}
        {hasChildren && (
            <motion.div
                animate={{ rotate: isExpanded ? 0 : -90 }}
                transition={{ duration: 0.2 }}
                className={`p-1 rounded-full ${level === 0 ? 'bg-white/30' : 'bg-gray-100 dark:bg-gray-700'} ml-2`}
            >
                <ChevronDown className={`w-4 h-4 ${level === 0 ? 'text-white' : 'text-gray-600 dark:text-gray-300'}`} />
            </motion.div>
        )}
      </motion.div>
    );

    return (
      <div key={role.id} className="flex flex-col items-center">
        {cardContent}

        <AnimatePresence>
          {hasChildren && isExpanded && (
            <motion.div 
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.3 }}
                className="flex flex-col items-center w-full relative"
            >
              {/* Vertical Connector Line from Parent */}
              <div className="w-0.5 h-6 bg-gray-300 dark:bg-gray-600"></div>
              
              <div className="flex justify-center w-full relative">
                {/* Horizontal Connector Line above children (Improved Width Calculation) */}
                <div 
                  className="absolute top-0 h-0.5 bg-gray-300 dark:bg-gray-600"
                  // Calculate width based on children span and gap (240px card + 48px gap = 288px per child group)
                  style={{ width: `calc(${children.length * 288}px - 48px)`}}
                ></div>

                <div className="flex gap-12 mt-0 relative pt-0.5"> {/* Increased gap for better spacing */}
                  {children.map((child, index) => (
                    <div key={child.id} className="relative flex flex-col items-center">
                      {/* Vertical Line down to child card */}
                      <div className="w-0.5 h-6 bg-gray-300 dark:bg-gray-600 z-10"></div>
                      {/* Recursive call for sub-role */}
                      {renderRole(child, level + 1)}
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  };

  // --- Main Render ---
  return (
    <div className="px-8 py-6 w-full bg-gray-100 dark:bg-gray-950 rounded-xl shadow-2xl min-h-[500px]">
      <h3 className="text-3xl font-extrabold text-center mb-10 text-primary dark:text-blue-300 border-b pb-3 border-gray-200 dark:border-gray-800">
        Organizational Structure Map
      </h3>
      
      {rolesData && rolesData.data && rolesData.data.length > 0 ? (
        <div
          ref={contentRef}
          // Flex column to ensure the root role is at the top
          className={`flex flex-col items-center my-4 py-4 overflow-auto max-h-[85vh]`}
        >
          {/* Start the rendering from the top-most role */}
          <div className="pb-8">
             {renderRole(rolesData.data[0])}
          </div>
        </div>
      ) : (
        <p className="text-center text-gray-500 py-20">Loading hierarchy data...</p>
      )}
    </div>
  );
};

export default RoleHierarchyVisual;