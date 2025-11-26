import { useDispatch, useSelector } from "react-redux";
import { updateProfile } from "@/redux/slices/ProfileSlice";
import { RootState } from "@/redux/store";

interface ProfileFieldProps {
  label: string;
  field: keyof RootState["profile"];
  type?: string;
  placeholder?: string;
  isSelect?: boolean;
  options?: string[];
}

const ProfileField = ({ label, field, type = "text", placeholder = "", isSelect = false, options = [] }: ProfileFieldProps) => {
  const dispatch = useDispatch();
  const { isEditing, ...profile } = useSelector((state: RootState) => state.profile);

  return (
    <div>
      {isEditing ? (
        <div className="flex flex-col">
          <label className="text-gray-600 text-sm">{label}</label>
          {isSelect ? (
            <select
              className="w-full border p-2 rounded-md"
              value={profile[field] as string}
              onChange={(e) => dispatch(updateProfile({ [field]: e.target.value }))}
            >
              {options.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          ) : (
            <input
              type={type}
              className="w-full border p-2 rounded-md"
              value={profile[field] as string}
              placeholder={placeholder}
              onChange={(e) => dispatch(updateProfile({ [field]: e.target.value }))}
            />
          )}
        </div>
      ) : (
        <p className="text-gray-700">
          {label}: <span className="font-medium">{profile[field] as string || "-"}</span>
        </p>
      )}
    </div>
  );
};

export default ProfileField;
