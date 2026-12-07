import api from "./axiosConfig";

export const getCommodities = async (config = {}) => {
    const response = await api.get("/commodities", config);
    return response.data;
};

export const getVarieties = async (commodity, config = {}) => {
    const response = await api.get("/commodities/varieties", {
        ...config,
        params: { commodity }
    });
    return response.data;
};

export const getGrades = async (commodity, variety, config = {}) => {
    const response = await api.get("/commodities/grades", {
        ...config,
        params: { commodity, variety }
    });
    return response.data;
};
